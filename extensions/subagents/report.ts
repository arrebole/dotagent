import { readFileSync, renameSync, writeFileSync } from "node:fs";

/** 主代理通过该环境变量告诉子代理把报告写到哪里。 */
export const REPORT_ENV = "PI_SUBAGENT_REPORT";

export interface Report {
  /** 写入时间，用于区分新旧报告。 */
  at: number;
  text: string;
  error?: string;
  sessionFile?: string;
}

export function writeReport(file: string, report: Report): void {
  // 先写临时文件再改名，避免主代理读到半截内容。
  writeFileSync(`${file}.tmp`, JSON.stringify(report), { mode: 0o600 });
  renameSync(`${file}.tmp`, file);
}

/** 还没有报告时返回 undefined。 */
export function readReport(file: string): Report | undefined {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Report;
  } catch {
    return undefined;
  }
}

export function formatReport(report: Report): string {
  return (report.error ? `Error: ${report.error}\n\n` : "") + (report.text || "(no text output)") +
    (report.sessionFile ? `\n\nSession: ${report.sessionFile}` : "");
}
