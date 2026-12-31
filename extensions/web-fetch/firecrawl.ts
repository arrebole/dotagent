import { createProvider, envApiKeyAuth, type ProviderStreams } from "@earendil-works/pi-ai";
import { type FetchInput, validateInput } from "./schema.ts";

export const authId = "api.firecrawl.dev/default";
const baseUrl = "https://api.firecrawl.dev";
const authOnlyApi: ProviderStreams = {
  stream() { throw new Error("Firecrawl does not support model streaming."); },
  streamSimple() { throw new Error("Firecrawl does not support model streaming."); },
};

// Same id and auth configuration as web_search. Provider registration replaces
// by id, so either extension may be loaded first, or on its own.
export function createFirecrawlProvider() {
  return createProvider({
    id: authId,
    name: "Firecrawl Search",
    baseUrl,
    auth: { apiKey: envApiKeyAuth("Firecrawl API Key", ["FIRECRAWL_API_KEY"]) },
    models: [],
    api: authOnlyApi,
  });
}

export function missingKeyError(): Error {
  return new Error(`未配置 Firecrawl API 密钥。请运行 /login ${authId}，或设置 FIRECRAWL_API_KEY。`);
}

export interface ScrapedPage {
  url: string;
  title?: string;
  markdown: string;
  statusCode?: number;
  warning?: string;
}

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

export async function scrapePage(input: FetchInput, apiKey: string, signal?: AbortSignal): Promise<ScrapedPage> {
  signal?.throwIfAborted();
  validateInput(input);
  if (!apiKey.trim()) throw missingKeyError();
  const timeout = input.timeout ?? 60_000;
  const deadline = AbortSignal.timeout(timeout + 10_000);
  const requestSignal = signal ? AbortSignal.any([signal, deadline]) : deadline;
  try {
    const response = await fetch(`${baseUrl}/v2/scrape`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        formats: ["markdown"],
        onlyMainContent: input.onlyMainContent ?? true,
        timeout,
      }),
      signal: requestSignal,
    });
    // Keep the same deadline through body consumption, not just response headers.
    const text = await response.text();
    requestSignal.throwIfAborted();
    let payload: Record<string, unknown>;
    try {
      payload = object(JSON.parse(text));
    } catch {
      throw new Error(`Firecrawl API 返回非 JSON 响应 (HTTP ${response.status})。`);
    }
    if (!response.ok || payload.success !== true) {
      const message = typeof payload.error === "string" ? payload.error : "抓取失败";
      // Do not echo arbitrary response bodies or credentials into tool errors.
      throw new Error(`Firecrawl API error (${response.status}): ${message.replaceAll(apiKey.trim(), "[redacted]").slice(0, 2000)}`);
    }
    const data = object(payload.data);
    const metadata = object(data.metadata);
    const statusCode = typeof metadata.statusCode === "number" ? metadata.statusCode : undefined;
    if (statusCode !== undefined && statusCode >= 400) {
      throw new Error(`Firecrawl 抓取目标网页失败 (HTTP ${statusCode})。`);
    }
    if (typeof data.markdown !== "string") {
      throw new Error("Firecrawl API 响应缺少 Markdown 正文。");
    }
    return {
      url: typeof metadata.sourceURL === "string" ? metadata.sourceURL : input.url,
      title: typeof metadata.title === "string" ? metadata.title : undefined,
      markdown: data.markdown,
      statusCode,
      warning: typeof data.warning === "string" ? data.warning
        : typeof payload.warning === "string" ? payload.warning : undefined,
    };
  } catch (error) {
    signal?.throwIfAborted();
    if (deadline.aborted) throw new Error(`Web fetch request timed out after ${timeout + 10_000}ms.`);
    throw error;
  }
}
