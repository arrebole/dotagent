import { mkdirSync, readFileSync, rmSync, watch, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { formatReport, readReport, REPORT_ENV } from "./report.ts";
import type { Rex } from "./rex.ts";

export const MAX_AGENTS = 4;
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

export interface SubagentsOptions {
  rex: Rex;
  /** 主代理所在的窗格。 */
  parentBlock: string;
  /** 本会话专用的目录，保存报告和恢复所需的状态。 */
  dir: string;
  /** 主代理派发的任务有了结果：完成、失败，或未汇报就退出。 */
  onResult(name: string, status: string, body: string): void;
  /** 子代理的数量或状态有变化。 */
  onChange(agents: ReadonlyArray<Readonly<Agent>>): void;
}

export interface StartOptions {
  name: string;
  prompt: string;
  cwd: string;
  /** 附加的 pi 命令行参数，如模型与信任设置。 */
  piArgs: string[];
}

export type Subagents = ReturnType<typeof openSubagents>;

/**
 * 管理一个主代理会话的全部子代理。dir 中留有上次的状态时（/reload 或主代理崩溃后恢复），
 * 会重新接管仍存在的窗格。用完必须 dispose。
 */
export function openSubagents({ rex, parentBlock, dir, onResult, onChange }: SubagentsOptions) {
  const agents = new Map<string, Agent>();
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const statePath = join(dir, "agents.json");
  const reportPath = (name: string) => join(dir, `${name}.report.json`);

  function changed() {
    if (signal.aborted) return; // dispose 之后目录可能已删除，或已由新实例接管
    writeFileSync(statePath, JSON.stringify([...agents.values()]), { mode: 0o600 });
    onChange([...agents.values()]);
  }

  function restore(): Agent[] {
    try {
      return JSON.parse(readFileSync(statePath, "utf8")) as Agent[];
    } catch {
      return [];
    }
  }

  function collect(agent: Agent) {
    const report = readReport(reportPath(agent.name));
    if (!report || report.at <= agent.seen) return;
    const wasPending = agent.pending;
    agent.seen = report.at;
    agent.pending = false;
    changed();
    if (wasPending) onResult(agent.name, report.error ? "failed" : "finished", formatReport(report));
  }

  function forget(agent: Agent) {
    agents.delete(agent.name);
    if (!signal.aborted) rmSync(reportPath(agent.name), { force: true });
    changed();
  }

  /** 子代理自行退出，或用户手动关掉窗格时，同步回收。 */
  async function track(agent: Agent) {
    const stale = () => signal.aborted || agents.get(agent.name) !== agent;
    await rex.waitForExit(agent.block, signal);
    if (stale()) return;
    // 窗格以 --keep-open 创建，先取出错误信息再关闭。
    const screen = await rex.capture(agent.block).catch(() => "");
    await rex.close(agent.block).catch(() => {});
    if (stale()) return;
    collect(agent);
    const { pending } = agent;
    forget(agent);
    if (pending) {
      const tail = screen.trim().split("\n").slice(-20).join("\n");
      onResult(agent.name, "exited without reporting", tail || "The pane was closed or pi exited. It is no longer available.");
    }
  }

  async function closeAgent(agent: Agent) {
    agents.delete(agent.name); // 先移除，避免 track 把主动关闭误报为意外退出
    try {
      await rex.close(agent.block);
    } catch (error) {
      agents.set(agent.name, agent);
      throw error;
    }
    forget(agent);
  }

  function find(name: string): Agent {
    const agent = agents.get(name);
    if (!agent) throw new Error(`没有名为 "${name}" 的子代理。当前：${[...agents.keys()].join(", ") || "无"}`);
    return agent;
  }

  mkdirSync(dir, { recursive: true, mode: 0o700 });
  for (const agent of restore()) agents.set(agent.name, agent);
  const watcher = watch(dir, () => {
    for (const agent of [...agents.values()]) collect(agent);
  });
  for (const agent of [...agents.values()]) {
    collect(agent);
    void track(agent);
  }
  changed();

  return {
    /** 打开窗格并派发任务；结果之后由 onResult 送达。 */
    async start({ name, prompt, cwd, piArgs }: StartOptions): Promise<void> {
      if (agents.has(name)) throw new Error(`子代理 "${name}" 已存在，请用 send 继续对话，或先 close。`);
      if (agents.size >= MAX_AGENTS) throw new Error(`最多同时存在 ${MAX_AGENTS} 个子代理，请先 close 不再使用的。`);

      // 第一个放在主窗格右侧，之后依次对半拆分已有的子代理窗格，4 个时高度均等。
      const blocks = [...agents.values()].map((agent) => agent.block);
      const block = await rex.split({
        anchor: blocks[Math.max(0, blocks.length - 2)] ?? parentBlock,
        direction: blocks.length ? "below" : "right",
        label: name,
        cwd,
        env: { [REPORT_ENV]: reportPath(name) },
        command: [
          "pi", "--name", `subagent: ${name}`, "-e", REPORTER, "--exclude-tools", "subagents", ...piArgs, "--", PREAMBLE + prompt,
        ],
      });
      if (signal.aborted) {
        // 开窗格期间会话已结束，没有人再接管它。
        await rex.close(block).catch(() => {});
        throw new Error(`会话已结束，子代理 "${name}" 未启动。`);
      }
      const agent: Agent = { name, block, pending: true, seen: 0 };
      agents.set(name, agent);
      changed();
      void track(agent);
    },

    async send(name: string, prompt: string): Promise<void> {
      const agent = find(name);
      await rex.send(agent.block, prompt);
      agent.pending = true;
      changed();
    },

    /** 最新报告的文本；还没有报告时返回 undefined。 */
    read(name: string): string | undefined {
      const report = readReport(reportPath(find(name).name));
      return report && formatReport(report);
    },

    list(): ReadonlyArray<Readonly<Agent>> {
      return [...agents.values()];
    },

    async close(name: string): Promise<void> {
      await closeAgent(find(name));
    },

    /** 关闭全部子代理，返回它们的名称。 */
    async closeAll(): Promise<string[]> {
      const targets = [...agents.values()];
      for (const agent of targets) await closeAgent(agent);
      return targets.map((agent) => agent.name);
    },

    /** 结束管理。keepPanes 为 true 时保留窗格和状态，供下次 openSubagents 接管。 */
    async dispose({ keepPanes }: { keepPanes: boolean }): Promise<void> {
      watcher.close();
      lifetime.abort();
      const blocks = [...agents.values()].map((agent) => agent.block);
      agents.clear();
      if (keepPanes) return;
      await Promise.allSettled(blocks.map((block) => rex.close(block)));
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
