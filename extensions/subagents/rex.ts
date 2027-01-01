import { setTimeout as sleep } from "node:timers/promises";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export interface SplitOptions {
  anchor: string;
  direction: "right" | "below";
  label: string;
  cwd: string;
  env: Record<string, string>;
  command: string[];
}

export type Rex = ReturnType<typeof createRex>;

/** rex wait 在目标不存在时的退出码。 */
const NOT_FOUND = 3;

export function createRex(pi: Pick<ExtensionAPI, "exec">, retryDelayMs = 5_000) {
  async function run(args: string[]): Promise<string> {
    const result = await pi.exec("rex", args, { timeout: 15_000 });
    if (result.code !== 0) {
      throw new Error(`rex ${args[0]} 失败：${result.stderr.trim() || `退出码 ${result.code}`}`);
    }
    return result.stdout;
  }

  return {
    /** 新建窗格并返回完整 block ID，不抢占焦点。 */
    async split(options: SplitOptions): Promise<string> {
      const env = Object.entries(options.env).flatMap(([name, value]) => ["--env", `${name}=${value}`]);
      const stdout = await run([
        "split", "-b", options.anchor, `--split=${options.direction}`, "--focus=false", "--keep-open", "--json",
        "--label", options.label, "-c", options.cwd, ...env, "--", ...options.command,
      ]);
      const block = (JSON.parse(stdout) as { block_ids?: string[] }).block_ids?.[0];
      // rex 会把空的 -b 当成当前窗格，因此绝不能让空 ID 流入后续命令。
      if (!block) throw new Error("rex split 没有返回 block ID。");
      return block;
    },
    async send(block: string, text: string): Promise<void> {
      await run(["send", "--submit", "-b", block, "--", text]);
    },
    /** 关闭窗格；窗格已不存在也算成功。 */
    async close(block: string): Promise<void> {
      try {
        await run(["block", "close", block]);
      } catch (error) {
        if (!/not found/.test(String(error))) throw error;
      }
    },
    async capture(block: string): Promise<string> {
      return run(["capture", "-b", block, "--trim"]);
    },
    /**
     * 一直等到窗格内的程序退出、窗格被关闭或 signal 中止；rex 自身故障（如断连）时重试。
     * 退出码会与子进程自己的退出码混淆，只有真正结束时 stdout 才有 JSON，因此以 stdout 为准。
     */
    async waitForExit(block: string, signal: AbortSignal): Promise<void> {
      while (!signal.aborted) {
        const { code, stdout } = await pi.exec("rex", ["wait", block, "--json"], { signal });
        if (stdout.trim() || code === NOT_FOUND) return;
        await sleep(retryDelayMs, undefined, { signal }).catch(() => {});
      }
    },
  };
}
