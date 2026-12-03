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

Fixed: `toToolSchema` and `toTool` read a callable Standard JSON Schema, such as an ArkType type. They returned `undefined` for it before.

Fixed: `toToolSchema` and `toTool` let an optional OpenAI property that has an `enum`, a `const`, or an `anyOf` accept `null`. The type allowed `null`, but the value list did not, so a JSON Schema validator rejected the `null` the schema invited. OpenAI's own optional-field example leaves the enum as is, and the widened form is valid under both readings.

Fixed: `toToolSchema` and `toTool` no longer append "Dropped unsupported keyword" to the description for `$schema`, `$id`, `examples`, and the other pure annotations. Zod and Valibot emit `$schema` on every schema. A constraint of 1 now reads "1 character", "1 item", or "1 property".

Fixed: `toToolSchema` and `toTool` find recursive `$ref` cycles in linear time. A ring of 1000 definitions took about 19 seconds. It now takes milliseconds.

Fixed: `toToolSchema` and `toTool` return no schema and one warning for a schema nested more than 500 levels deep. They threw a stack overflow `RangeError` at about 1000 levels.

Fixed: `checkToolSchema` names itself in argument errors, and an `undefined` entry in `schemas` adds the "not a schema" warning. It threw before.

Added: `rulesCheckedAt` is the ISO date the provider rules were last checked. The first value is `2026-11-30`.

Changed: `toToolSchema` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, and other objects from their constructor name, such as `a Date` or `an Error`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `toToolSchema` now throws `toToolSchema: expected "options" to be an object, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `options.provider` and `options.format`.
