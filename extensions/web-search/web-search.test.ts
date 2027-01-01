import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import webSearch from "./index.ts";
import exa from "./providers/exa.ts";
import firecrawl from "./providers/firecrawl.ts";
import tavily from "./providers/tavily.ts";
import type { SearchProviderAdapter, SearchRequest } from "./providers/types.ts";

const KEY = "test-key";

function mockFetch(t: TestContext, respond: () => Response) {
  const calls: Array<{ url: string; headers: Record<string, string>; body: Record<string, unknown> }> = [];
  t.mock.method(globalThis, "fetch", async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: String(url),
      headers: init?.headers as Record<string, string>,
      body: JSON.parse(String(init?.body)),
    });
    return respond();
  });
  return calls;
}

async function search(provider: SearchProviderAdapter, request: SearchRequest): Promise<string> {
  const result = await provider.executeSearch(request, KEY);
  return result.content.map((item) => item.type === "text" ? item.text : "").join("\n");
}

const invalid: Array<[SearchProviderAdapter, Omit<SearchRequest, "query"> & { query?: string }, RegExp]> = [
  [tavily, { numResults: 21 }, /Tavily 的 numResults/],
  [tavily, { startDate: "2026/01/01" }, /Tavily 的 startDate 必须使用/],
  [tavily, { endDate: "2026-01-01T00:00:00Z" }, /Tavily 的 endDate 必须使用/],
  [tavily, { startDate: "2026-02-01", endDate: "2026-01-01" }, /Tavily 的 startDate 不能晚于/],
  [firecrawl, { query: "x".repeat(501) }, /最长 500 字符/],
  [firecrawl, { includeDomains: ["a.com"], excludeDomains: ["b.com"] }, /includeDomains 和 excludeDomains/],
  [firecrawl, { startDate: "2026/01/01" }, /Firecrawl 的 startDate 必须使用/],
  [firecrawl, { startDate: "2026-02-01", endDate: "2026-01-01" }, /Firecrawl 的 startDate 不能晚于/],
  [firecrawl, { startDate: "2026-01-01", options: { timeRange: "day" } }, /timeRange/],
  [firecrawl, { options: { categories: ["gov", "pdf"] } }, /只能单独使用/],
  [firecrawl, { options: { country: "China" } }, /country/],
];

test("适配器在发出请求前拒绝不合法的参数", async (t) => {
  const calls = mockFetch(t, () => Response.json({}));
  for (const [provider, request, message] of invalid) {
    await assert.rejects(search(provider, { query: "q", ...request }), message);
  }
  assert.equal(calls.length, 0);
});

test("Exa 转换请求并格式化结果", async (t) => {
  const calls = mockFetch(t, () => Response.json({ results: [{ title: "标题", url: "https://a.com" }] }));
  const text = await search(exa, { query: "q", startDate: "2026-01-01T00:00:00Z" });
  assert.equal(calls[0].url, "https://api.exa.ai/search");
  assert.equal(calls[0].headers["x-api-key"], KEY);
  assert.deepEqual(calls[0].body, {
    query: "q", type: "auto", numResults: 10, startPublishedDate: "2026-01-01T00:00:00Z", contents: { highlights: true },
  });
  assert.match(text, /标题[\s\S]*https:\/\/a\.com/);
});

test("Tavily 转换请求并格式化结果", async (t) => {
  const calls = mockFetch(t, () => Response.json({ query: "q", results: [{ title: "标题", url: "https://a.com" }] }));
  const text = await search(tavily, { query: "q", numResults: 20, startDate: "2026-01-01", endDate: "2026-01-01" });
  assert.equal(calls[0].url, "https://api.tavily.com/search");
  assert.equal(calls[0].headers.Authorization, `Bearer ${KEY}`);
  assert.equal(calls[0].body.max_results, 20);
  assert.equal(calls[0].body.start_date, "2026-01-01");
  assert.equal(calls[0].body.end_date, "2026-01-01");
  assert.match(text, /标题[\s\S]*https:\/\/a\.com/);
});

test("Firecrawl 转换请求并格式化结果", async (t) => {
  const calls = mockFetch(t, () => Response.json({ success: true, data: { web: [{ title: "标题", url: "https://a.com" }] } }));
  const text = await search(firecrawl, {
    query: "q", startDate: "2026-01-02", endDate: "2026-02-03", options: { country: "cn" },
  });
  assert.equal(calls[0].url, "https://api.firecrawl.dev/v2/search");
  assert.equal(calls[0].headers.Authorization, `Bearer ${KEY}`);
  assert.equal(calls[0].body.tbs, "cdr:1,cd_min:01/02/2026,cd_max:02/03/2026");
  assert.equal(calls[0].body.country, "CN");
  assert.match(text, /标题[\s\S]*https:\/\/a\.com/);
});

test("工具在缺少密钥时提示登录，不发出请求", async (t) => {
  const calls = mockFetch(t, () => Response.json({}));
  let tool: { execute(...args: unknown[]): Promise<unknown> } | undefined;
  webSearch({
    registerProvider() {},
    registerTool(definition: unknown) { tool = definition as typeof tool; },
  } as unknown as ExtensionAPI);
  for (const apiKey of [undefined, "  "]) {
    const ctx = { modelRegistry: { getProviderAuth: async () => ({ auth: { apiKey } }) } };
    await assert.rejects(
      tool!.execute("id", { provider: "tavily", query: "q" }, undefined, undefined, ctx),
      /\/login api\.tavily\.com\/default/,
    );
  }
  assert.equal(calls.length, 0);
});

for (const provider of [exa, tavily, firecrawl]) {
  test(`${provider.name} 的报错会隐去密钥并限制长度`, async (t) => {
    mockFetch(t, () => new Response(`bad key ${KEY} ${"x".repeat(5000)}`, { status: 401 }));
    await assert.rejects(search(provider, { query: "q" }), (error: Error) => {
      assert.match(error.message, /API error \(401\): bad key \[redacted\]/);
      assert.ok(!error.message.includes(KEY));
      assert.ok(error.message.length < 2100);
      return true;
    });
  });

  test(`${provider.name} 返回非 JSON 或非对象响应时给出明确提示`, async (t) => {
    let body = "<html>";
    mockFetch(t, () => new Response(body));
    await assert.rejects(search(provider, { query: "q" }), /返回非 JSON 响应 \(HTTP 200\)/);
    body = "null";
    await assert.rejects(search(provider, { query: "q" }), /响应格式异常 \(HTTP 200\)/);
  });
}

test("Firecrawl 以 HTTP 200 返回失败时同样隐去密钥", async (t) => {
  mockFetch(t, () => Response.json({ success: false, error: `invalid ${KEY}` }));
  await assert.rejects(search(firecrawl, { query: "q" }), /^Error: Firecrawl API error \(200\): invalid \[redacted\]$/);
});
