# `interpolate`

Replaces `{name}` or `{{name}}` placeholders with string values.

## Import

```ts
import { interpolate } from "@sgx4u/string";
```

## Signature

```ts
function interpolate(options: InterpolateOptionsType): string | undefined;
```

## Parameters

### `template`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The template that contains placeholders.

### `values`

- **Type:** `Record<string, unknown>`
- **Required:** yes
- **Default:**
- **Meaning:** Own properties used to fill placeholders. Keys are matched exactly. Inherited properties are not used.

### `pattern`

- **Type:** `InterpolatePatternType`
- **Required:** no
- **Default:** `"curly"`
- **Meaning:** `"curly"` matches `{name}`. `"double-curly"` matches `{{name}}`. A key is ASCII letters, digits, and underscore.

### `missing`

- **Type:** `InterpolateMissingType`
- **Required:** no
- **Default:** `"empty"`
- **Meaning:** `"empty"` replaces a missing key with `""`. `"keep"` leaves the placeholder text in the result. A key that is present with the value `undefined` is not missing. `String(undefined)` is `"undefined"`.

## Examples

```ts
interpolate({ template: "Hi {name}", values: { name: "Ada" } });
// "Hi Ada"
```

## Edge cases

A missing key becomes an empty string, or stays as the placeholder when `missing` is `keep`. Throws `TypeError` when `values` is not a non-null object. Throws `RangeError` when `pattern` or `missing` is not a known value.
