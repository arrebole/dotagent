import { Type } from "typebox";
import { stringEnum } from "../string-enum.ts";

// 统一工具暴露的高级参数；服务商只读取属于自己的字段。
export const searchOptions = Type.Object(
  {
    type: Type.Optional(stringEnum(["auto", "fast", "instant", "deep-lite", "deep", "deep-reasoning"] as const, { default: "auto", description: "[Exa] Default auto. Choose deep or deep-reasoning only for multi-step research; may increase latency and cost." })),
    highlights: Type.Optional(Type.Boolean({ default: true, description: "[Exa/Firecrawl] Return query-relevant highlight snippets (on by default)." })),
    text: Type.Optional(Type.Boolean({ default: false, description: "[Exa] Request full page text; may increase latency. The tool shows only the first 2000 characters per result." })),
    maxTextCharacters: Type.Optional(Type.Integer({ minimum: 1, description: "[Exa] Server-side max characters of full text; only applies when text=true. The tool still shows only the first 2000 characters." })),
    summary: Type.Optional(Type.Boolean({ default: false, description: "[Exa] Generate a summary for each result; may increase latency and cost. Enable only when needed." })),
    category: Type.Optional(stringEnum(["company", "people", "research paper", "news", "personal site", "financial report"] as const, { description: "[Exa] Restrict to a content category." })),
    maxAgeHours: Type.Optional(Type.Integer({ minimum: -1, description: "[Exa] Max content cache age in hours; 0 forces a live crawl, -1 uses cache only." })),
    outputSchema: Type.Optional(Type.Unsafe<Record<string, unknown>>({ type: "object", additionalProperties: {}, description: "[Exa] JSON Schema for structured output." })),

    searchDepth: Type.Optional(stringEnum(["basic", "advanced", "fast", "ultra-fast"] as const, { default: "basic", description: "[Tavily] Default basic. advanced is more accurate but slower and uses more credits." })),
    topic: Type.Optional(stringEnum(["general", "news", "finance"] as const, { default: "general", description: "[Tavily] Search topic." })),
    days: Type.Optional(Type.Integer({ minimum: 1, description: "[Tavily] Limit to the last N days; mainly for news." })),
    timeRange: Type.Optional(stringEnum(["day", "week", "month", "year", "d", "w", "m", "y"] as const, { description: "[Tavily/Firecrawl] Relative publish time range. For Firecrawl, cannot be combined with startDate/endDate." })),
    chunksPerSource: Type.Optional(Type.Integer({ minimum: 1, maximum: 3, description: "[Tavily] Number of content chunks per source." })),
    includeAnswer: Type.Optional(Type.Boolean({ default: true, description: "[Tavily] This tool generates an answer by default; set false when you only need sources, to reduce latency and cost." })),
    answerDepth: Type.Optional(stringEnum(["basic", "advanced"] as const, { description: "[Tavily] Answer detail level; ignored when includeAnswer=false." })),
    includeRawContent: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Request cleaned full page content. The tool shows only the first 1500 characters per result." })),
    rawContentFormat: Type.Optional(stringEnum(["markdown", "text"] as const, { description: "[Tavily] Format of full page content; ignored when includeRawContent=false." })),
    includeImages: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Include image results." })),
    includeImageDescriptions: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Include image descriptions." })),
    includeFavicon: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Include favicon URLs." })),
    country: Type.Optional(Type.String({ description: "[Tavily/Firecrawl] Prefer sources from this country. Tavily uses the full English country name (e.g. china); Firecrawl uses a two-letter country code (e.g. CN)." })),
    autoParameters: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Let Tavily choose search parameters automatically." })),
    exactMatch: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Require exact matches of the query." })),
    includeUsage: Type.Optional(Type.Boolean({ default: false, description: "[Tavily] Include credit usage." })),
    safeSearch: Type.Optional(Type.Boolean({ default: false, description: "[Tavily/Firecrawl] Enable safe search." })),

    sources: Type.Optional(Type.Array(stringEnum(["web", "news", "images"] as const), { description: "[Firecrawl] Sources to search, default web only. With multiple sources, numResults applies per source." })),
    categories: Type.Optional(Type.Array(stringEnum(["developer", "research", "pdf", "gov"] as const), { description: "[Firecrawl] Restrict to categories: developer (code repositories and developer docs), research (academic sites), pdf (PDF files), gov (government statutes and regulations). developer and gov must be used alone." })),
    scrape: Type.Optional(stringEnum(["markdown", "summary"] as const, { description: "[Firecrawl] Scrape each result's full content (markdown) or a summary (summary); uses extra credits and is slower. The tool shows only the first 2000 characters per result." })),
    sortByDate: Type.Optional(Type.Boolean({ default: false, description: "[Firecrawl] Sort results by date." })),
    location: Type.Optional(Type.String({ description: "[Firecrawl] Geographic location, e.g. Shanghai,China; also set country for best results." })),
  },
  { description: "Provider-specific advanced options; options for other providers are ignored. Prefer defaults for ordinary queries, and enable deep search, answers, or content extraction only when needed.", additionalProperties: false },
);
