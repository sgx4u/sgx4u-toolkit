# `parseJSONPointer`

Parses an RFC 6901 JSON Pointer into path segments.

## Import

```ts
import { parseJSONPointer } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function parseJSONPointer(
    pointer: unknown,
): PathSegmentType[] | undefined;
```

## Parameters

### `pointer`

- **Type:** `unknown,`
- **Required:** yes
- **Default:**
- **Meaning:** `""` is the whole document and returns an empty array. Any other pointer must start with `/`. `~1` is `/` and `~0` is `~`. An illegal escape returns `undefined`. The `-` token stays a string so an array append can see it. Canonical array indexes become numbers. A value that is not a string returns `undefined`.

## Examples

```ts
parseJSONPointer("")
// []
parseJSONPointer("/a~1b/0")
// ["a/b", 0]
parseJSONPointer("/-")
// ["-"]
parseJSONPointer("a")
// undefined
parseJSONPointer(1)
// undefined
```

## Edge cases

`""` returns `[]`. `~1` is `/` and `~0` is `~`. `~` is decoded before the rest of the token, so `~01` is `~` followed by `1`. A `~` that is not `~0` or `~1` returns `undefined`. A non-empty pointer that does not start with `/` returns `undefined`. A non-string returns `undefined`.


`""`: `[]`.
`"/"`: `[""]`.
`"//a"`: `["", "a"]`.
`"/01"`: `["01"]`.
`"/~"` and `"/~2"`: `undefined`.
`null`, a number, an array: `undefined`.

## Related

- [`formatJSONPointer`](../format-json-pointer/format-json-pointer.md) Use it when you need an RFC 6901 pointer.
- [`parseObjectPath`](../parse-object-path/parse-object-path.md) Use it when you have path text and need segments.
- [`formatObjectPath`](../format-object-path/format-object-path.md) Use it when you have segments and need path text.
