# `formatObjectPath`

Formats segments as a dot path or a JSON Pointer.

## Import

```ts
import { formatObjectPath } from "@sgx4u/object";
```

## Signature

```ts
function formatObjectPath(
    formatObjectPathArguments: FormatObjectPathArgumentsType,
): string | undefined;
```

## Parameters

### `segments`

- **Type:** `readonly PathSegmentType[]`
- **Required:** yes
- **Default:**
- **Meaning:** Segments to format. A value that is not an array returns `undefined`. A segment that is not a string or a finite number returns `undefined`.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How the segments are written.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used by a dot path.

## Examples

```ts
formatObjectPath({ segments: ["a", "b", 0] });
// "a.b[0]"

formatObjectPath({ segments: ["a", "b"], pathStyle: "json-pointer" });
// "/a/b"
```

## Edge cases

This is the inverse of `parseObjectPath` for segments that function produces. A number is written as `[n]` in a dot path and as a decimal token in a pointer. String segments escape the delimiter, brackets, and backslash. An empty string segment is written as `[]` in a dot path, because an empty dotted segment is not a legal path. The segment array is not mutated. A non-array `segments` returns `undefined`. A segment that is not a string or a finite number returns `undefined`. A missing or non-object arguments value returns `undefined`.

String segments `["a", "b"]`: `"a.b"`, which `parseObjectPath` reads back as `["a", "b"]`.
A number in a dot path is written as `[n]`, for example `"a.b[0]"`. `parseObjectPath("a.b[0]")` returns `["a", "b", 0]`.
A number in a JSON Pointer: `"/a/0"`, which parses back to `["a", 0]`.
An empty string segment in a dot path: `["a", "", "b"]` becomes `"a[].b"`, which parses back to the same segments.
A segment that is not a string or a finite number: `undefined`.
`segments` is not an array: `undefined`.

Throws `RangeError` when `pathStyle` is unknown or `pathDelimiter` is empty.

## Related

- [`parseJSONPointer`](../parse-json-pointer/parse-json-pointer.md) Use it when the text is an RFC 6901 pointer.
- [`formatJSONPointer`](../format-json-pointer/format-json-pointer.md) Use it when you need an RFC 6901 pointer.
- [`parseObjectPath`](../parse-object-path/parse-object-path.md) Use it when you have path text and need segments.
