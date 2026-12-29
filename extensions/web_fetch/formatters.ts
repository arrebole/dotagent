import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withFileMutationQueue } from "@earendil-works/pi-coding-agent";
import type { ScrapedPage } from "./firecrawl.ts";

export const MAX_OUTPUT_BYTES = 64 * 1024;

// Byte-based truncation without splitting UTF-8 characters, including a single
// very long line (which line-based truncators may drop entirely).
export function utf8Head(text: string, maxBytes: number): string {
  const buffer = Buffer.from(text);
  if (buffer.length <= maxBytes) return text;
  let end = Math.max(0, maxBytes);
  while (end > 0 && (buffer[end] & 0xc0) === 0x80) end--;
  return buffer.subarray(0, end).toString("utf8");
}

export async function formatPage(page: ScrapedPage, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const output = [
    `Title: ${page.title ?? "(untitled)"}`,
    `URL: ${page.url}`,
    ...(page.statusCode !== undefined ? [`HTTP status: ${page.statusCode}`] : []),
    ...(page.warning ? [`Warning: ${page.warning}`] : []),
    "",
    page.markdown || "[No Markdown content returned.]",
  ].join("\n");
  const totalBytes = Buffer.byteLength(output);
  const truncated = totalBytes > MAX_OUTPUT_BYTES;
  let text = output;
  let fullOutputPath: string | undefined;
  if (truncated) {
    const directory = await mkdtemp(join(tmpdir(), "pi-web-fetch-"));
    fullOutputPath = join(directory, "page.md");
    try {
      await withFileMutationQueue(fullOutputPath, () => writeFile(fullOutputPath!, output, {
        encoding: "utf8", mode: 0o600, signal,
      }));
      signal?.throwIfAborted();
      const notice = `\n\n[Output truncated to 64 KiB; full output: ${totalBytes} bytes. Full Markdown saved to: ${fullOutputPath}. Use read with offset/limit to continue.]`;
      text = utf8Head(output, MAX_OUTPUT_BYTES - Buffer.byteLength(notice)) + notice;
    } catch (error) {
      await rm(directory, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
  }
  return {
    content: [{ type: "text" as const, text }],
    // Never hide an unbounded second copy of the page in persisted details.
    details: { provider: "firecrawl", truncated, totalBytes, fullOutputPath },
  };
}
