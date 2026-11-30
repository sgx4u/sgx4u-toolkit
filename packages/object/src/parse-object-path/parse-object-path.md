# `parseObjectPath`

Parses path text into segments.

## Import

```ts
import { parseObjectPath } from "@sgx4u/object";
```

## Signature

```ts
function parseObjectPath(path: string): PathSegmentType[] | undefined;
function parseObjectPath(
    parseObjectPathArguments: ParseObjectPathArgumentsType,
): PathSegmentType[] | undefined;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `path`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Path text. A non-string returns `undefined`.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How `path` is parsed. An unknown value raises `RangeError`.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used by a dot path.

## Examples

```ts
parseObjectPath("a.b.0.c");
// ["a", "b", 0, "c"]

parseObjectPath({ path: "/a/b/0", pathStyle: "json-pointer" });
// ["a", "b", 0]
```

## Edge cases

A string uses dot style and `"."`. An options object is recognized when it is a plain object, owns `path`, and owns no other keys. An illegal string returns `undefined` and does not throw. An unknown `pathStyle` or an empty `pathDelimiter` on the options form raises `RangeError`. An empty string is the empty path and returns an empty array. Canonical indexes become numbers. The input string is not modified.

`""`: `[]`.
`"a..b"`, `"."`, or an unfinished bracket: `undefined`.
`"a.b[0].c"` or a path that ends in `]`: Parsed as `["a", "b", 0, "c"]`. A trailing delimiter such as `a[0].` returns `undefined`.
A number, or an object that also owns another key: `undefined`. It is not the options form.
`{ path: 1, pathStyle: "bad" }`: `RangeError` for `pathStyle`, before the non-string path returns `undefined`.

## Related

- [`formatObjectPath`](../format-object-path/format-object-path.md) Use it when you have segments and need path text.
- [`parseJSONPointer`](../parse-json-pointer/parse-json-pointer.md) Use it when the text is an RFC 6901 pointer.
- [`formatJSONPointer`](../format-json-pointer/format-json-pointer.md) Use it when you need an RFC 6901 pointer.
