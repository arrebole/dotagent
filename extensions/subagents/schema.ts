import { Type, type Static } from "typebox";

export const THINKING_LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"] as const;

export const subagentParameters = Type.Object({
  action: Type.Enum(["start", "send", "read", "list", "close"], { type: "string" }),
  name: Type.Optional(Type.String({
    pattern: "^[a-z0-9][a-z0-9-]{0,31}$",
    description: 'Subagent name, e.g. "auth-research". Required except for list. close also accepts "all".',
  })),
  prompt: Type.Optional(Type.String({ minLength: 1, description: "start: self-contained task. send: follow-up message." })),
  model: Type.Optional(Type.String({ description: "start only: model id (your current provider is preferred) or provider/id. Defaults to your current model." })),
  thinking: Type.Optional(Type.Enum([...THINKING_LEVELS], {
    type: "string", description: "start only: thinking level. Defaults to your current level.",
  })),
}, { additionalProperties: false });

export type SubagentInput = Static<typeof subagentParameters>;
