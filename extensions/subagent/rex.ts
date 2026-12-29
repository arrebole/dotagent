import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export interface SplitOptions {
  anchor: string;
  direction: "right" | "below";
  label: string;
  cwd: string;
  env: Record<string, string>;
  command: string[];
}

export function createRex(pi: Pick<ExtensionAPI, "exec">) {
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
    async close(block: string): Promise<void> {
      await run(["block", "close", block]);
    },
    async capture(block: string): Promise<string> {
      return run(["capture", "-b", block, "--trim"]);
    },
    /** 一直等到窗格内的程序退出或窗格被关闭。 */
    async waitForExit(block: string, signal: AbortSignal): Promise<void> {
      await pi.exec("rex", ["wait", block, "--json"], { signal });
    },
  };
}
