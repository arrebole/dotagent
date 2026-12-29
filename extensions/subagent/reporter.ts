import { renameSync, writeFileSync } from "node:fs";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export const REPORT_ENV = "PI_SUBAGENT_REPORT";

export interface Report {
  at: number;
  text: string;
  error?: string;
  sessionFile?: string;
}

/** 仅由子代理进程通过 `pi -e` 加载：每次运行结束后，把最后一条回复写入报告文件。 */
export default function subagentReporter(pi: ExtensionAPI) {
  const file = process.env[REPORT_ENV];
  if (!file) return;

  pi.on("agent_settled", (event, ctx) => {
    // 用户按 Esc 打断通常是要接管对话，等下一次正常结束再汇报。
    if (event.aborted) return;
    let report: Report | undefined;
    for (const entry of ctx.sessionManager.getBranch()) {
      if (entry.type !== "message" || entry.message.role !== "assistant") continue;
      const { content, stopReason, errorMessage } = entry.message;
      report = {
        at: Date.now(),
        text: content.filter((item) => item.type === "text").map((item) => item.text).join("\n").trim(),
        error: stopReason === "error" ? (errorMessage ?? "unknown error") : undefined,
        sessionFile: ctx.sessionManager.getSessionFile(),
      };
    }
    if (!report) return;
    // 先写临时文件再改名，避免主代理读到半截内容。
    writeFileSync(`${file}.tmp`, JSON.stringify(report), { mode: 0o600 });
    renameSync(`${file}.tmp`, file);
  });
}
