# `formatSprintf`

Formats a template with a small, safe `sprintf` subset.

## Import

```ts
import { formatSprintf } from "@sgx4u/string";
```

## Signature

```ts
function formatSprintf(options: FormatSprintfOptionsType): string | undefined;
```

## Parameters

### `template`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The template that contains `%` specifiers.

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** Arguments consumed by unnumbered specifiers and selected by numbered ones.

## Examples

```ts
formatSprintf({ template: "Hi %s", values: ["Ada"] });
// "Hi Ada"
```

## Edge cases

A missing argument throws `RangeError`. Throws `TypeError` when `values` is not an array. `JSON.stringify` and `Number` may also throw for values they cannot convert.
