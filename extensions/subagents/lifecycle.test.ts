import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { openSubagents, type Subagents } from "./lifecycle.ts";
import { readReport, REPORT_ENV, writeReport } from "./report.ts";
import reporter from "./reporter.ts";
import type { Rex, SplitOptions } from "./rex.ts";

/** 内存中的窗格，代替 rex。 */
function fakePanes() {
  const splits: SplitOptions[] = [];
  const sent: string[] = [];
  const closed: string[] = [];
  const exits = new Map<string, () => void>();
  const rex: Rex = {
    async split(options) { return `block:${splits.push(options)}`; },
    async send(_block, text) { sent.push(text); },
    async close(block) { closed.push(block); exits.get(block)?.(); },
    async capture() { return "last screen"; },
    waitForExit: (block, signal) => new Promise((resolve) => {
      exits.set(block, resolve);
      signal.addEventListener("abort", () => resolve(), { once: true });
    }),
  };
  return { rex, splits, sent, closed, exit: (block: string) => exits.get(block)?.() };
}

function setup(t: TestContext) {
  const dir = join(mkdtempSync(join(tmpdir(), "subagents-test-")), "session");
  const panes = fakePanes();
  const results: string[] = [];
  const opened: Subagents[] = [];
  const open = () => {
    const subagents = openSubagents({
      rex: panes.rex, parentBlock: "block:main", dir,
      onResult: (name, status, body) => results.push(`${name} ${status}: ${body}`),
      onChange() {},
    });
    opened.push(subagents);
    return subagents;
  };
  t.after(async () => {
    for (const subagents of opened) await subagents.dispose({ keepPanes: true });
    rmSync(join(dir, ".."), { recursive: true, force: true });
  });
  let at = 0;
  /** 模拟子代理进程写入报告。 */
  const report = (index: number, text: string, error?: string) =>
    writeReport(panes.splits[index].env[REPORT_ENV], { at: ++at, text, error });
  return { dir, panes, results, open, report };
}

const task = (name: string) => ({ name, prompt: "task", cwd: "/work", piArgs: ["--approve"] });
/** 等文件监听和异步跟踪处理完。 */
const settle = () => sleep(60);

async function until(condition: () => boolean) {
  for (let i = 0; i < 200 && !condition(); i++) await sleep(10);
  assert.ok(condition(), "等待超时");
}

test("任务完成时通知一次；用户自己聊出来的报告只供 read", async (t) => {
  const { open, report, results, panes } = setup(t);
  const subagents = open();
  await subagents.start(task("a"));
  assert.equal(subagents.read("a"), undefined);

  report(0, "done");
  await until(() => results.length === 1);
  assert.deepEqual(results, ["a finished: done"]);
  assert.equal(subagents.list()[0].pending, false);

  report(0, "chat with user");
  await until(() => subagents.read("a") === "chat with user");
  await settle();
  assert.equal(results.length, 1);

  await subagents.send("a", "more");
  assert.deepEqual(panes.sent, ["more"]);
  assert.equal(subagents.list()[0].pending, true);
  report(0, "", "boom");
  await until(() => results.length === 2);
  assert.match(results[1], /^a failed: Error: boom/);
});

test("主动关闭不会误报为意外退出", async (t) => {
  const { open, results, panes } = setup(t);
  const subagents = open();
  await subagents.start(task("a"));
  await subagents.close("a");
  await settle();
  assert.deepEqual(panes.closed, ["block:1"]);
  assert.deepEqual(results, []);
  assert.deepEqual(subagents.list(), []);
  await assert.rejects(subagents.close("a"), /没有名为 "a"/);
});

test("关闭失败时保留子代理", async (t) => {
  const { open, panes } = setup(t);
  const subagents = open();
  await subagents.start(task("a"));
  const { close } = panes.rex;
  panes.rex.close = async () => { throw new Error("rex 故障"); };
  await assert.rejects(subagents.close("a"), /rex 故障/);
  assert.equal(subagents.list().length, 1);
  panes.rex.close = close;
  assert.deepEqual(await subagents.closeAll(), ["a"]);
});

test("退出前刚写好的报告按完成处理，没有报告才算意外退出", async (t) => {
  const { open, report, results, panes } = setup(t);
  const subagents = open();
  await subagents.start(task("a"));
  await subagents.start(task("b"));
  report(0, "just in time");
  panes.exit("block:1");
  panes.exit("block:2");
  await until(() => subagents.list().length === 0);
  assert.deepEqual(results.sort(), ["a finished: just in time", "b exited without reporting: last screen"]);
});

test("重载后接管原有窗格，并补收期间的报告", async (t) => {
  const { open, report, results, panes } = setup(t);
  const before = open();
  await before.start(task("a"));
  await before.dispose({ keepPanes: true });
  report(0, "while away");
  await settle();
  assert.deepEqual(results, []);

  const after = open();
  assert.deepEqual(results, ["a finished: while away"]);
  assert.deepEqual(after.list().map((agent) => agent.block), ["block:1"]);
  assert.deepEqual(panes.closed, []);
  panes.exit("block:1");
  await until(() => after.list().length === 0);
});

test("会话结束时关闭所有窗格并删除目录", async (t) => {
  const { open, dir, results, panes } = setup(t);
  const subagents = open();
  await subagents.start(task("a"));
  await subagents.start(task("b"));
  await subagents.dispose({ keepPanes: false });
  await settle();
  assert.deepEqual(panes.closed, ["block:1", "block:2"]);
  assert.equal(existsSync(dir), false);
  assert.deepEqual(results, []);
});

test("开窗格期间会话结束时，不留下无人接管的窗格", async (t) => {
  const { open, panes } = setup(t);
  const subagents = open();
  const starting = subagents.start(task("a"));
  const ended = subagents.dispose({ keepPanes: false });
  await assert.rejects(starting, /会话已结束/);
  await ended;
  assert.deepEqual(panes.closed, ["block:1"]);
});

test("限制数量和重名，并按顺序拆分窗格", async (t) => {
  const { open, panes } = setup(t);
  const subagents = open();
  await subagents.start(task("a"));
  await assert.rejects(subagents.start(task("a")), /已存在/);
  for (const name of ["b", "c", "d"]) await subagents.start(task(name));
  await assert.rejects(subagents.start(task("e")), /最多同时存在 4 个/);
  assert.deepEqual(panes.splits.map(({ anchor, direction }) => `${anchor} ${direction}`), [
    "block:main right", "block:1 below", "block:1 below", "block:2 below",
  ]);
  const { command, cwd } = panes.splits[0];
  assert.equal(cwd, "/work");
  assert.ok(command.includes("--approve"));
  assert.match(command.at(-1)!, /Task:\ntask$/);
});

test("reporter 写入最后一条回复，用户按 Esc 打断时不写", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "subagents-test-"));
  const file = join(dir, "a.report.json");
  process.env[REPORT_ENV] = file;
  t.after(() => {
    delete process.env[REPORT_ENV];
    rmSync(dir, { recursive: true, force: true });
  });
  let settled: ((event: unknown, ctx: unknown) => void) | undefined;
  reporter({ on: (_name: string, handler: typeof settled) => { settled = handler; } } as unknown as ExtensionAPI);
  const message = (text: string) => ({ type: "message", message: { role: "assistant", content: [{ type: "text", text }], stopReason: "stop" } });
  const ctx = { sessionManager: { getBranch: () => [message("first"), message("last")], getSessionFile: () => "/s.jsonl" } };

  settled!({ aborted: true }, ctx);
  assert.equal(readReport(file), undefined);
  settled!({ aborted: false }, ctx);
  assert.equal(readReport(file)?.text, "last");
  assert.equal(readReport(file)?.sessionFile, "/s.jsonl");
  assert.deepEqual(readdirSync(dir), ["a.report.json"]);
});
