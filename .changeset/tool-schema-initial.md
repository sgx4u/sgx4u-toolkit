---
"@sgx4u/tool-schema": minor
---

Summary: First release of @sgx4u/tool-schema, for provider-correct JSON Schema for OpenAI, Anthropic, Gemini, and MCP tools.

Added: `toToolSchema` turns a Standard JSON Schema object or a plain JSON Schema object into a provider schema and lists every lossy change. `lossy` defaults to `"describe"`. `"error"` returns `jsonSchema: undefined` and the warnings.

Added: `toTool` builds the provider tool object. OpenAI defaults to the Responses API flat tool. `format: "chat-completions"` nests the fields under `function`. Anthropic sets `strict: true`. Gemini uses `parametersJsonSchema`. MCP uses `inputSchema`, or `outputSchema` when `io` is `"output"`. An invalid name returns `undefined`.

Added: `checkToolSchema` returns the warnings `toToolSchema` would produce. `schemas` counts Anthropic's 20-tool, 24-optional, and 16-union request limits.

Added: `createToolSchema` returns `toToolSchema`, `toTool`, and `checkToolSchema` with `provider`, `lossy`, and `io` bound. Instances do not share mutable state.

Added: `toOpenAIToolSchema`, `toOpenAITool`, and `checkOpenAIToolSchema` from `@sgx4u/tool-schema/openai`. `fineTuned: true` drops the extra keywords fine-tuned models reject.

Added: `toAnthropicToolSchema`, `toAnthropicTool`, and `checkAnthropicToolSchema` from `@sgx4u/tool-schema/anthropic`.

Added: `toGeminiToolSchema`, `toGeminiTool`, and `checkGeminiToolSchema` from `@sgx4u/tool-schema/gemini`.

Added: `toMCPToolSchema`, `toMCPTool`, and `checkMCPToolSchema` from `@sgx4u/tool-schema/mcp`.

Added: `rulesCheckedAt` is the ISO date the provider rules were last checked. The first value is `2026-11-30`.
