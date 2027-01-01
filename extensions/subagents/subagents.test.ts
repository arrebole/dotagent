import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { setImmediate as tick } from "node:timers/promises";
import type { ExecResult, ExtensionAPI } from "@earendil-works/pi-coding-agent";
import subagents from "./index.ts";
import { createRex } from "./rex.ts";

const result = (code: number, stdout = ""): ExecResult => ({ code, stdout, stderr: "", killed: false, truncated: false });
const DISCONNECTED = result(4);
const live = () => new AbortController().signal;

function rexReturning(...results: ExecResult[]) {
  const calls: string[][] = [];
  const rex = createRex({
    exec: async (_command, args) => {
      calls.push(args);
      const next = results.shift();
      assert.ok(next, "多余的 rex 调用");
      return next;
    },
  }, 1);
  return { rex, calls };
}

test("waitForExit 在程序退出、窗格关闭或窗格不存在时返回", async () => {
  for (const ended of [
    result(0, '{"exit_code":0}\n'),
    result(4, '{"exit_code":4,"error":"exit status 4"}\n'), // 与断连的退出码相同
    result(1, '{"block_id":"block:1","reason":"request"}\n'),
    result(3),
  ]) {
    const { rex, calls } = rexReturning(ended);
    await rex.waitForExit("block:1", live());
    assert.deepEqual(calls, [["wait", "block:1", "--json"]]);
  }
});

test("waitForExit 在 rex 故障时重试，直到真正结束", async () => {
  const { rex, calls } = rexReturning(DISCONNECTED, result(1), result(0, '{"exit_code":0}\n'));
  await rex.waitForExit("block:1", live());
  assert.equal(calls.length, 3);
});

test("waitForExit 在重试间隔中可以立即中止", async () => {
  const controller = new AbortController();
  let calls = 0;
  const rex = createRex({ exec: async () => { calls++; return DISCONNECTED; } }, 60_000);
  const waiting = rex.waitForExit("block:1", controller.signal);
  await tick();
  controller.abort();
  await waiting;
  assert.equal(calls, 1);
});

/** 启动一个子代理，并让 rex wait 返回指定结果；之后的 wait 一直挂起到中止。 */
async function startWithWait(first: ExecResult) {
  const commands: string[] = [];
  const messages: string[] = [];
  const handlers = new Map<string, (event: unknown, ctx: unknown) => unknown>();
  let tool: { execute(...args: unknown[]): Promise<{ content: Array<{ text: string }> }> } | undefined;
  let waits = 0;
  const ctx = {
    cwd: "/", ui: { setStatus() {} }, sessionManager: { getSessionId: () => `test-${randomUUID()}` },
    isProjectTrusted: () => true,
  };
  const previous = process.env.REX_BLOCK;
  process.env.REX_BLOCK = "block:main";
  try {
    subagents({
      on: (name: string, handler: (event: unknown, ctx: unknown) => unknown) => handlers.set(name, handler),
      registerTool: (definition: unknown) => { tool = definition as typeof tool; },
      registerCommand() {},
      getThinkingLevel: () => "off",
      sendMessage: (message: { content: string }) => messages.push(message.content),
      exec: async (_command: string, args: string[], options?: { signal?: AbortSignal }) => {
        commands.push(args[0]);
        if (args[0] === "split") return result(0, '{"block_ids":["block:1"]}');
        if (args[0] !== "wait") return result(0);
        if (waits++ === 0) return first;
        return new Promise<ExecResult>((resolve) =>
          options?.signal?.addEventListener("abort", () => resolve(result(143)), { once: true }));
      },
    } as unknown as ExtensionAPI);
  } finally {
    if (previous === undefined) delete process.env.REX_BLOCK;
    else process.env.REX_BLOCK = previous;
  }
  const run = async (params: unknown) => (await tool!.execute("id", params, undefined, undefined, ctx)).content[0].text;
  await handlers.get("session_start")!({}, ctx);
  await run({ action: "start", name: "worker", prompt: "task" });
  for (let i = 0; i < 5; i++) await tick();
  return {
    commands, messages,
    list: () => run({ action: "list" }),
    shutdown: () => handlers.get("session_shutdown")!({ reason: "quit" }, ctx),
  };
}

test("rex 断连时保留子代理，不关闭窗格也不通知主代理", async () => {
  const session = await startWithWait(DISCONNECTED);
  try {
    assert.match(await session.list(), /^worker: running/);
    assert.ok(!session.commands.includes("block"));
    assert.deepEqual(session.messages, []);
  } finally {
    await session.shutdown();
  }
});

test("子代理未汇报就退出时关闭窗格并通知主代理", async () => {
  const session = await startWithWait(result(4, '{"exit_code":4}\n'));
  try {
    assert.equal(await session.list(), "No subagents.");
    assert.ok(session.commands.includes("block"));
    assert.equal(session.messages.length, 1);
    assert.match(session.messages[0], /worker exited without reporting/);
  } finally {
    await session.shutdown();
  }
});
