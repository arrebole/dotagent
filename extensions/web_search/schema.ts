import { Type, type Static } from "typebox";
import { searchOptions } from "./providers/options.ts";
import { stringEnum } from "./string-enum.ts";

export const searchParameters = Type.Object({
  provider: stringEnum(["exa", "tavily", "firecrawl"], {
    description: "Search provider: Tavily for quick lookups, news, and finance; Exa for semantic search, in-depth research, and structured output; Firecrawl for search with full page content, or for code repositories, papers, PDFs, news, and images.",
  }),
  query: Type.String({ minLength: 1, description: "Search query; keep it focused on one specific question." }),
  numResults: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10, description: "Number of results, default 10. Exa and Firecrawl allow up to 100; Tavily allows up to 20 and rejects larger values." })),
  includeDomains: Type.Optional(Type.Array(Type.String(), { description: "Only search these domains." })),
  excludeDomains: Type.Optional(Type.Array(Type.String(), { description: "Exclude these domains." })),
  startDate: Type.Optional(Type.String({ description: "Earliest publish date. Exa accepts ISO 8601; Tavily and Firecrawl require YYYY-MM-DD." })),
  endDate: Type.Optional(Type.String({ description: "Latest publish date. Exa accepts ISO 8601; Tavily and Firecrawl require YYYY-MM-DD." })),
  options: Type.Optional(searchOptions),
}, { additionalProperties: false });

export type SearchInput = Static<typeof searchParameters>;
