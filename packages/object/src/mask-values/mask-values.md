# `maskValues`

Returns a copy of `object` with the listed paths replaced.

## Import

```ts
import { maskValues } from "@sgx4u/object";
```

## Signature

```ts
function maskValues(maskValuesArguments: MaskValuesArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to copy. A value that is not object-like returns `undefined`.

### `paths`

- **Type:** `readonly ObjectPathType[]`
- **Required:** yes
- **Default:**
- **Meaning:** Paths to replace. A missing or illegal path is ignored.

### `replaceWith`

- **Type:** `unknown`
- **Required:** no
- **Default:** `"[Redacted]"`
- **Meaning:** The value written at each found path.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How string paths are parsed.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used when `pathStyle` is `"dot"`.

## Examples

```ts
maskValues({
    object: { password: "secret", id: 1 },
    paths: ["password"],
});
// { password: "[Redacted]", id: 1 }
```

## Edge cases

A path is written only when `readPathSegments` finds it. Missing paths are ignored. Unchanged parts keep their references. The input is not mutated. A value that is not object-like returns `undefined`. A missing or non-object arguments value returns `undefined`.

Each path is parsed with `pathStyle` and `pathDelimiter`. The default style is `"dot"` and the default delimiter is `"."`. A path is written only when `readPathSegments` finds it. Missing and illegal paths are ignored. The replacement defaults to `"[Redacted]"`.

Unchanged parts of the tree keep their references. When no path is found, the same object is returned. A value that is not object-like returns `undefined`. Dangerous path segments are skipped by the path reader.

Missing path, or a path such as `"a..b"`: Ignored.
No path found: The same reference.
`null` or a primitive: `undefined`.
Invalid `pathStyle` or empty `pathDelimiter`: `RangeError`.
JSON pointer path: Parsed with `pathStyle: "json-pointer"`.

Throws `RangeError` when `pathStyle` or `pathDelimiter` is invalid.

## Related

- [`sanitizeObject`](../sanitize-object/sanitize-object.md) Use it when dangerous keys are removed.
- [`removeEmptyValues`](../remove-empty-values/remove-empty-values.md) Use it when empty values are dropped.
