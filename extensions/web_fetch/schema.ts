import { Type, type Static } from "typebox";

export const fetchParameters = Type.Object({
  url: Type.String({ minLength: 1, description: "Single HTTP or HTTPS URL to scrape with Firecrawl." }),
  onlyMainContent: Type.Optional(Type.Boolean({ default: true, description: "Exclude navigation, headers and footers." })),
  includeTags: Type.Optional(Type.Array(Type.String({ minLength: 1 }), { description: "HTML tags or CSS selectors to include." })),
  excludeTags: Type.Optional(Type.Array(Type.String({ minLength: 1 }), { description: "HTML tags or CSS selectors to exclude." })),
  waitFor: Type.Optional(Type.Integer({ minimum: 0, maximum: 60_000, default: 0, description: "Additional wait before scraping, in milliseconds. Must be less than timeout." })),
  timeout: Type.Optional(Type.Integer({ minimum: 1_000, maximum: 300_000, default: 60_000, description: "Firecrawl server timeout in milliseconds; client allows 10 seconds extra." })),
}, { additionalProperties: false });

export type FetchInput = Static<typeof fetchParameters>;

export function validateInput(input: FetchInput): void {
  let url: URL;
  try {
    url = new URL(input.url);
  } catch {
    throw new Error("web_fetch 的 url 必须是完整的 HTTP 或 HTTPS 地址。");
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("web_fetch 仅支持不含用户名和密码的 HTTP 或 HTTPS 地址。");
  }
  if ((input.waitFor ?? 0) >= (input.timeout ?? 60_000)) {
    throw new Error("web_fetch 的 waitFor 必须小于 timeout。");
  }
}
