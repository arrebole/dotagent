import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { MAX_AGENTS, openSubagents, type Subagents } from "./lifecycle.ts";
import { createRex } from "./rex.ts";
import { type SubagentInput, subagentParameters, THINKING_LEVELS } from "./schema.ts";

export default function subagentsExtension(pi: ExtensionAPI) {
  const parentBlock = process.env.REX_BLOCK;
  if (!parentBlock) return; // 不在 rex 终端里，无法开窗格

  const rex = createRex(pi);
  let current: Subagents | undefined;

  function subagents(): Subagents {
    if (!current) throw new Error("会话尚未开始或已结束，无法使用子代理。");
    return current;
  }

  function modelArgs(model: string | undefined, thinking: string | undefined, ctx: ExtensionContext): string[] {
    const suffix = THINKING_LEVELS.map((level) => `:${level}`).find((item) => model?.endsWith(item));
    const provider = ctx.model?.provider;
    // 同名模型可能分属多个 provider，pi 会因歧义报错，因此优先用主代理当前的 provider。
    const sameProvider = provider && (!model || ctx.modelRegistry.find(provider, suffix ? model.slice(0, -suffix.length) : model));
    const modelId = model ?? ctx.model?.id;
    const args = [...(sameProvider ? ["--provider", provider] : []), ...(modelId ? ["--model", modelId] : [])];
    // --thinking 会覆盖 "model:high" 这样的后缀，所以模型自带强度时不再传继承值。
    if (thinking || !suffix) args.push("--thinking", thinking ?? pi.getThinkingLevel());
    return args;
  }

  pi.on("session_start", (_event, ctx) => {
    current = openSubagents({
      rex,
      parentBlock,
      dir: join(tmpdir(), `pi-subagents-${userInfo().uid}`, ctx.sessionManager.getSessionId()),
      onResult(name, status, body) {
        pi.sendMessage(
          { customType: "subagents", content: `[subagent ${name} ${status}]\n\n${body}`, display: true, details: { name, status } },
          { triggerTurn: true, deliverAs: "steer" },
        );
      },
      onChange(agents) {
        const running = agents.filter((agent) => agent.pending).length;
        ctx.ui.setStatus("subagents", agents.length ? `subagents: ${agents.length} (${running} running)` : undefined);
      },
    });
  });

  pi.on("session_shutdown", async (event) => {
    const ending = current;
    current = undefined;
    await ending?.dispose({ keepPanes: event.reason === "reload" });
  });

  pi.registerTool({
    name: "subagents",
    label: "Subagents",
    promptSnippet: "Run tasks in parallel in separate pi agents, each in its own visible terminal pane",
    promptGuidelines: [
      "After subagents start or send, do not poll or sleep: continue other work or end your turn. The result arrives as a message automatically.",
      "Close each subagent with subagents close as soon as you no longer need it.",
    ],
    description:
      "Manage subagents. Each is an interactive pi in a Rex pane beside you, and the user can talk to it directly. " +
      "start: open a pane and run a task; returns immediately. send: follow up with an existing subagent. " +
      "read: get its latest report, including replies to the user. list: show all. close: close the pane and end it. " +
      `Subagents share your working directory but not your context. At most ${MAX_AGENTS} at once; they cannot start subagents.`,
    parameters: subagentParameters,
    executionMode: "sequential",
    async execute(_toolCallId, params: SubagentInput, signal, _onUpdate, ctx) {
      signal?.throwIfAborted();
      const reply = (text: string) => ({ content: [{ type: "text" as const, text }], details: undefined });
      const { action, name = "", prompt } = params;

      switch (action) {
        case "start":
          if (!name || !prompt) throw new Error("start 需要 name 和 prompt。");
          if (name === "all") throw new Error('"all" 是保留名称。');
          await subagents().start({
            name, prompt, cwd: ctx.cwd,
            piArgs: [ctx.isProjectTrusted() ? "--approve" : "--no-approve", ...modelArgs(params.model, params.thinking, ctx)],
          });
          return reply(`Started ${name}. Its report will arrive as a message.`);
        case "send":
          if (!prompt) throw new Error("send 需要 prompt。");
          await subagents().send(name, prompt);
          return reply(`Sent to ${name}. Its report will arrive as a message.`);
        case "read":
          return reply(subagents().read(name) ?? `${name} has not reported yet.`);
        case "list":
          return reply(subagents().list()
            .map((agent) => `${agent.name}: ${agent.pending ? "running" : "idle"} (${agent.block})`).join("\n") || "No subagents.");
        case "close": {
          if (name === "all") return reply(`Closed ${(await subagents().closeAll()).join(", ") || "nothing"}.`);
          await subagents().close(name);
          return reply(`Closed ${name}.`);
        }
      }
    },
  });

  pi.registerCommand("subagents", {
    description: "List subagents and close one or all of them",
    handler: async (_args, ctx) => {
      const agents = subagents().list();
      if (!agents.length) return ctx.ui.notify("没有子代理", "info");
      const closeAll = "全部关闭";
      const options = new Map(agents.map((agent) => [`关闭 ${agent.name}（${agent.pending ? "运行中" : "空闲"}）`, agent.name]));
      const choice = await ctx.ui.select("子代理", [...options.keys(), ...(agents.length > 1 ? [closeAll] : [])]);
      if (choice === closeAll) return void await subagents().closeAll();
      const name = choice && options.get(choice);
      // 选择期间子代理可能已自行退出。
      if (name && subagents().list().some((agent) => agent.name === name)) await subagents().close(name);
    },
  });
}
