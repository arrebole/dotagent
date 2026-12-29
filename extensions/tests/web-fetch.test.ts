import assert from "node:assert/strict";
import { readFile, rm, stat } from "node:fs/promises";
import { dirname } from "node:path";
import { test } from "node:test";
import type { ExtensionAPI, ExtensionToolContext, ToolDefinition } from "@earendil-works/pi-coding-agent";
import { authId, scrapePage } from "../web_fetch/firecrawl.ts";
import { formatPage, MAX_OUTPUT_BYTES, utf8Head } from "../web_fetch/formatters.ts";
import webFetch from "../web_fetch/index.ts";
import webSearch from "../web_search/index.ts";
import { fetchParameters, validateInput } from "../web_fetch/schema.ts";

const url = "https://example.com/article";
const success = (markdown = "# Hello") => Response.json({
  success: true, data: { markdown, metadata: { title: "Example", sourceURL: url, statusCode: 200 } },
});

test("validates URL protocol, embedded credentials and wait/timeout relationship", () => {
  for (const invalid of ["not a url", "file:///etc/passwd", "ftp://example.com", "https://user:secret@example.com"]) {
    assert.throws(() => validateInput({ url: invalid }));
  }
  assert.throws(() => validateInput({ url, waitFor: 60_000 }), /waitFor/);
  validateInput({ url, waitFor: 60_000, timeout: 90_000 });
});

test("sends v2 Markdown defaults and parses metadata", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async (endpoint: string | URL, options?: RequestInit) => {
    assert.equal(endpoint, "https://api.firecrawl.dev/v2/scrape");
    assert.equal(options?.method, "POST");
    assert.equal((options?.headers as Record<string, string>).Authorization, "Bearer test-key");
    assert.deepEqual(JSON.parse(String(options?.body)), {
      url, formats: ["markdown"], onlyMainContent: true, timeout: 60_000,
    });
    return success();
  });
  assert.deepEqual(await scrapePage({ url }, "test-key"), {
    url, title: "Example", markdown: "# Hello", statusCode: 200, warning: undefined,
  });
  assert.equal(fetchMock.mock.callCount(), 1);
});

test("passes explicit false, selectors and waiting options", async (t) => {
  const input = { url, onlyMainContent: false, includeTags: ["article"], excludeTags: [".ad"], waitFor: 100, timeout: 1000 };
  t.mock.method(globalThis, "fetch", async (_endpoint: string | URL, options?: RequestInit) => {
    assert.deepEqual(JSON.parse(String(options?.body)), { ...input, formats: ["markdown"] });
    return success();
  });
  await scrapePage(input, "test-key");
});

test("reports HTTP, API, target and malformed response errors", async (t) => {
  for (const [response, expected] of [
    [Response.json({ success: false, error: "rate limit" }, { status: 429 }), /429.*rate limit/],
    [Response.json({ success: false, error: "failure test-key" }), /failure \[redacted\]/],
    [new Response("<html>Bad Gateway</html>", { status: 502 }), /非 JSON.*502/],
    [Response.json(null), /抓取失败/],
    [Response.json({ success: true, data: {} }), /缺少 Markdown/],
    [Response.json({ success: true, data: { markdown: "not found", metadata: { statusCode: 404 } } }), /目标网页失败.*404/],
  ] as const) {
    const mock = t.mock.method(globalThis, "fetch", async (_endpoint: string | URL, _options?: RequestInit) => response);
    await assert.rejects(scrapePage({ url }, "test-key"), expected);
    mock.mock.restore();
  }
});

test("rejects missing keys and pre-aborted requests without network access", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => success());
  await assert.rejects(scrapePage({ url }, " "), /FIRECRAWL_API_KEY/);
  await assert.rejects(scrapePage({ url }, "test-key", AbortSignal.abort()), { name: "AbortError" });
  assert.equal(mock.mock.callCount(), 0);
});

test("cancellation and timeout remain active while reading the response body", async (t) => {
  for (const timedOut of [false, true]) {
    const controller = new AbortController();
    const reason = new DOMException("cancelled", "AbortError");
      const timeoutMock = t.mock.method(AbortSignal, "timeout", () => controller.signal);
    const fetchMock = t.mock.method(globalThis, "fetch", async (_endpoint: string | URL, _options?: RequestInit) => ({
      text: async () => {
        controller.abort(reason);
        throw reason;
      },
    } as unknown as Response));
    await assert.rejects(
      scrapePage({ url, timeout: 1000 }, "test-key", timedOut ? undefined : controller.signal),
      timedOut ? /timed out after 11000ms/ : { name: "AbortError" },
    );
    assert.equal(timeoutMock.mock.calls[0].arguments[0], 11_000);
    fetchMock.mock.restore();
    timeoutMock.mock.restore();
  }
});

test("short pages stay inline; empty Markdown is explicit", async () => {
  const result = await formatPage({ url, title: "Example", markdown: "Hello" });
  assert.equal(result.details.truncated, false);
  assert.equal(result.details.fullOutputPath, undefined);
  assert.match(result.content[0].text, /Title: Example\nURL:.*\n\nHello/);
  assert.match((await formatPage({ url, markdown: "" })).content[0].text, /No Markdown content/);
});

test("64 KiB boundary includes metadata and truncation notice; full Unicode body is saved", async () => {
  const header = `Title: (untitled)\nURL: ${url}\n\n`;
  const exact = await formatPage({ url, markdown: "x".repeat(MAX_OUTPUT_BYTES - Buffer.byteLength(header)) });
  assert.equal(Buffer.byteLength(exact.content[0].text), MAX_OUTPUT_BYTES);
  assert.equal(exact.details.truncated, false);
  const markdown = "中文😀".repeat(20_000);
  const result = await formatPage({ url, markdown });
  const path = result.details.fullOutputPath!;
  try {
    assert.equal(result.details.truncated, true);
    assert.ok(Buffer.byteLength(result.content[0].text) <= MAX_OUTPUT_BYTES);
    assert.ok(!result.content[0].text.includes("\ufffd"));
    assert.ok(result.content[0].text.includes(path));
    assert.equal(await readFile(path, "utf8"), header + markdown);
    assert.equal((await stat(path)).mode & 0o777, 0o600);
  } finally {
    await rm(dirname(path), { recursive: true, force: true });
  }
});

test("UTF-8 truncation handles every byte boundary", () => {
  const input = "a中😀b";
  for (let bytes = 0; bytes <= Buffer.byteLength(input); bytes++) {
    const output = utf8Head(input, bytes);
    assert.ok(input.startsWith(output));
    assert.ok(Buffer.byteLength(output) <= bytes);
  }
});

test("web_fetch registers alone and alongside web_search in either order", async (t) => {
  t.mock.method(globalThis, "fetch", async () => success());
  for (const extensions of [[webFetch], [webFetch, webSearch], [webSearch, webFetch]]) {
    const providers = new Map<string, unknown>();
    const tools = new Map<string, ToolDefinition>();
    const pi = {
      registerProvider(provider: { id: string }) { providers.set(provider.id, provider); },
      registerTool(tool: ToolDefinition) { tools.set(tool.name, tool); },
    } as unknown as ExtensionAPI;
    for (const extension of extensions) extension(pi);
    assert.ok(providers.has(authId));
    const tool = tools.get("web_fetch")! as ToolDefinition<typeof fetchParameters>;
    const ctx = { modelRegistry: {
      async getProviderAuth(id: string) {
        assert.equal(id, authId);
        return { auth: { apiKey: "test-key" } };
      },
    } } as unknown as ExtensionToolContext;
    const result = await tool.execute("test", { url }, undefined, undefined, ctx);
    assert.match(result.content[0].type === "text" ? result.content[0].text : "", /# Hello/);
    const missingCtx = { modelRegistry: { async getProviderAuth() { return undefined; } } } as unknown as ExtensionToolContext;
    await assert.rejects(tool.execute("test", { url }, undefined, undefined, missingCtx), /FIRECRAWL_API_KEY/);
  }
});
