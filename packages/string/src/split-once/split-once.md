# `splitOnce`

Splits `value` on the first or last `separator`.

## Import

```ts
import { splitOnce } from "@sgx4u/string";
```

## Signature

```ts
function splitOnce(options: SplitOnceOptionsType): [string, string] | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to split. A non-string returns `undefined`.

### `separator`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The literal separator. An empty string throws.

### `from`

- **Type:** `"start" | "end"`
- **Required:** no
- **Default:** `"start"`
- **Meaning:** `"start"` uses the first match. `"end"` uses the last.

## Examples

```ts
splitOnce({ value: "a-b-c", separator: "-" });
// ["a","b-c"]
```

## Edge cases

An empty separator or an unknown `from` throws `RangeError`. An option with the wrong type throws `TypeError`.
