import { type FSWatcher, mkdirSync, readFileSync, rmSync, watch, writeFileSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { type Report, REPORT_ENV } from "./reporter.ts";
import { createRex } from "./rex.ts";

const MAX_AGENTS = 4;
const THINKING_LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"] as const;
const REPORTER = fileURLToPath(new URL("./reporter.ts", import.meta.url));
const PREAMBLE =
  "You are a subagent started by a main agent. You cannot see its conversation. " +
  "When you finish, your final message is sent back to it automatically, so make that message a complete, self-contained report. " +
  "The user can also talk to you in this terminal.\n\nTask:\n";

interface Agent {
  name: string;
  block: string;
  /** 主代理派发的任务还没有汇报。用户自己与子代理聊天不会置位，因此不会打扰主代理。 */
  pending: boolean;
  /** 已处理的最新报告时间。 */
  seen: number;
}

const parameters = Type.Object({
  action: Type.Enum(["start", "send", "read", "list", "close"], { type: "string" }),
  name: Type.Optional(Type.String({
    pattern: "^[a-z0-9][a-z0-9-]{0,31}$",
    description: 'Subagent name, e.g. "auth-research". Required except for list. close also accepts "all".',
  })),
  prompt: Type.Optional(Type.String({ minLength: 1, description: "start: self-contained task. send: follow-up message." })),
  model: Type.Optional(Type.String({ description: "start only: model id (your current provider is preferred) or provider/id. Defaults to your current model." })),
  thinking: Type.Optional(Type.Enum([...THINKING_LEVELS], {
    type: "string", description: "start only: thinking level. Defaults to your current level.",
  })),
}, { additionalProperties: false });

export default function subagentExtension(pi: ExtensionAPI) {
  const parentBlock = process.env.REX_BLOCK;
  if (!parentBlock) return; // 不在 rex 终端里，无法开窗格

  const rex = createRex(pi);
  const agents = new Map<string, Agent>();
  let dir = "";
  let watcher: FSWatcher | undefined;
  let lifetime = new AbortController();
  let ui: ExtensionContext["ui"] | undefined;

  const reportPath = (name: string) => join(dir, `${name}.report.json`);
  const statePath = () => join(dir, "agents.json");

  function readJson<T>(path: string): T | undefined {
    try {
      return JSON.parse(readFileSync(path, "utf8")) as T;
    } catch {
      return undefined;
    }
  }

  function changed() {
    if (dir) writeFileSync(statePath(), JSON.stringify([...agents.values()]), { mode: 0o600 });
    const running = [...agents.values()].filter((agent) => agent.pending).length;
    ui?.setStatus("subagent", agents.size ? `subagents: ${agents.size} (${running} running)` : undefined);
  }

  function notifyMain(name: string, status: string, body: string) {
    pi.sendMessage(
      { customType: "subagent", content: `[subagent ${name} ${status}]\n\n${body}`, display: true, details: { name, status } },
      { triggerTurn: true, deliverAs: "steer" },
    );
  }

  const formatReport = (report: Report) =>
    (report.error ? `Error: ${report.error}\n\n` : "") + (report.text || "(no text output)") +
    (report.sessionFile ? `\n\nSession: ${report.sessionFile}` : "");

  function collect(agent: Agent) {
    const report = readJson<Report>(reportPath(agent.name));
    if (!report || report.at <= agent.seen) return;
    const wasPending = agent.pending;
    agent.seen = report.at;
    agent.pending = false;
    changed();
    if (wasPending) notifyMain(agent.name, report.error ? "failed" : "finished", formatReport(report));
  }

  function forget(agent: Agent) {
    agents.delete(agent.name);
    rmSync(reportPath(agent.name), { force: true });
    changed();
  }

  /** 子代理自行退出，或用户手动关掉窗格时，同步回收。 */
  async function track(agent: Agent) {
    const { signal } = lifetime;
    await rex.waitForExit(agent.block, signal);
    if (signal.aborted || agents.get(agent.name) !== agent) return;
    // 窗格以 --keep-open 创建，先取出错误信息再关闭。
    const screen = await rex.capture(agent.block).catch(() => "");
    await rex.close(agent.block).catch(() => {});
    if (signal.aborted || agents.get(agent.name) !== agent) return;
    collect(agent);
    const { pending } = agent;
    forget(agent);
    if (pending) {
      const tail = screen.trim().split("\n").slice(-20).join("\n");
      notifyMain(agent.name, "exited without reporting", tail || "The pane was closed or pi exited. It is no longer available.");
    }
  }

  async function close(agent: Agent) {
    agents.delete(agent.name); // 先移除，避免 track 把主动关闭误报为意外退出
    try {
      await rex.close(agent.block);
    } catch (error) {
      if (!/not found/.test(String(error))) {
        agents.set(agent.name, agent);
        throw error;
      }
    }
    forget(agent);
  }

  function find(name: string | undefined): Agent {
    const agent = name ? agents.get(name) : undefined;
    if (!agent) throw new Error(`没有名为 "${name ?? ""}" 的子代理。当前：${[...agents.keys()].join(", ") || "无"}`);
    return agent;
  }

  async function start(name: string, prompt: string, model: string | undefined, thinking: string | undefined, ctx: ExtensionContext) {
    if (name === "all") throw new Error('"all" 是保留名称。');
    if (agents.has(name)) throw new Error(`子代理 "${name}" 已存在，请用 send 继续对话，或先 close。`);
    if (agents.size >= MAX_AGENTS) throw new Error(`最多同时存在 ${MAX_AGENTS} 个子代理，请先 close 不再使用的。`);

    const suffix = THINKING_LEVELS.map((level) => `:${level}`).find((item) => model?.endsWith(item));
    const provider = ctx.model?.provider;
    // 同名模型可能分属多个 provider，pi 会因歧义报错，因此优先用主代理当前的 provider。
    const sameProvider = provider && (!model || ctx.modelRegistry.find(provider, suffix ? model.slice(0, -suffix.length) : model));
    const modelId = model ?? ctx.model?.id;
    const modelArgs = [...(sameProvider ? ["--provider", provider] : []), ...(modelId ? ["--model", modelId] : [])];
    // --thinking 会覆盖 "model:high" 这样的后缀，所以模型自带强度时不再传继承值。
    if (thinking || !suffix) modelArgs.push("--thinking", thinking ?? pi.getThinkingLevel());
    // 第一个放在主窗格右侧，之后依次对半拆分已有的子代理窗格，4 个时高度均等。
    const blocks = [...agents.values()].map((agent) => agent.block);
    const block = await rex.split({
      anchor: blocks[Math.max(0, blocks.length - 2)] ?? parentBlock!,
      direction: blocks.length ? "below" : "right",
      label: name,
      cwd: ctx.cwd,
      env: { [REPORT_ENV]: reportPath(name) },
      command: [
        "pi", "--name", `subagent: ${name}`, "-e", REPORTER, "--exclude-tools", "subagent",
        ctx.isProjectTrusted() ? "--approve" : "--no-approve", ...modelArgs, "--", PREAMBLE + prompt,
      ],
    });
    const agent: Agent = { name, block, pending: true, seen: 0 };
    agents.set(name, agent);
    changed();
    void track(agent);
  }

  pi.on("session_start", (_event, ctx) => {
    ui = ctx.ui;
    lifetime = new AbortController();
    dir = join(tmpdir(), `pi-subagents-${userInfo().uid}`, ctx.sessionManager.getSessionId());
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    // /reload 或主代理崩溃后恢复同一会话时，重新接管仍存在的窗格。
    for (const agent of readJson<Agent[]>(statePath()) ?? []) agents.set(agent.name, agent);
    watcher = watch(dir, () => {
      for (const agent of [...agents.values()]) collect(agent);
    });
    for (const agent of [...agents.values()]) {
      collect(agent);
      void track(agent);
    }
    changed();
  });

  pi.on("session_shutdown", async (event) => {
    watcher?.close();
    lifetime.abort();
    if (event.reason !== "reload") {
      await Promise.allSettled([...agents.values()].map((agent) => rex.close(agent.block)));
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
    agents.clear();
    dir = "";
  });

  pi.registerTool({
    name: "subagent",
    label: "Subagent",
    promptSnippet: "Run tasks in parallel in separate pi agents, each in its own visible terminal pane",
    promptGuidelines: [
      "After subagent start or send, do not poll or sleep: continue other work or end your turn. The result arrives as a message automatically.",
      "Close each subagent with subagent close as soon as you no longer need it.",
    ],
    description:
      "Manage subagents. Each is an interactive pi in a Rex pane beside you, and the user can talk to it directly. " +
      "start: open a pane and run a task; returns immediately. send: follow up with an existing subagent. " +
      "read: get its latest report, including replies to the user. list: show all. close: close the pane and end it. " +
      `Subagents share your working directory but not your context. At most ${MAX_AGENTS} at once; they cannot start subagents.`,
    parameters,
    executionMode: "sequential",
    async execute(_toolCallId, params, signal, _onUpdate, ctx) {
      signal?.throwIfAborted();
      const reply = (text: string) => ({ content: [{ type: "text" as const, text }], details: undefined });
      const { action, name, prompt } = params;

      switch (action) {
        case "start":
          if (!name || !prompt) throw new Error("start 需要 name 和 prompt。");
          await start(name, prompt, params.model, params.thinking, ctx);
          return reply(`Started ${name}. Its report will arrive as a message.`);
        case "send": {
          const agent = find(name);
          if (!prompt) throw new Error("send 需要 prompt。");
          await rex.send(agent.block, prompt);
          agent.pending = true;
          changed();
          return reply(`Sent to ${agent.name}. Its report will arrive as a message.`);
        }
        case "read": {
          const agent = find(name);
          const report = readJson<Report>(reportPath(agent.name));
          return reply(report ? formatReport(report) : `${agent.name} has not reported yet.`);
        }
        case "list":
          return reply([...agents.values()]
            .map((agent) => `${agent.name}: ${agent.pending ? "running" : "idle"} (${agent.block})`).join("\n") || "No subagents.");
        case "close": {
          const targets = name === "all" ? [...agents.values()] : [find(name)];
          for (const agent of targets) await close(agent);
          return reply(`Closed ${targets.map((agent) => agent.name).join(", ") || "nothing"}.`);
        }
      }
    },
  });

  pi.registerCommand("subagents", {
    description: "List subagents and close one or all of them",
    handler: async (_args, ctx) => {
      if (!agents.size) return ctx.ui.notify("没有子代理", "info");
      const options = new Map([...agents.values()].map((agent) =>
        [`关闭 ${agent.name}（${agent.pending ? "运行中" : "空闲"}）`, [agent]]));
      if (agents.size > 1) options.set("全部关闭", [...agents.values()]);
      const choice = await ctx.ui.select("子代理", [...options.keys()]);
      for (const agent of (choice && options.get(choice)) || []) await close(agent);
    },
  });
}
