# `formatJSONPointer`

Formats path segments as an RFC 6901 JSON Pointer.

## Import

```ts
import { formatJSONPointer } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function formatJSONPointer(segments: unknown): string | undefined;
```

## Parameters

### `segments`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** `~` is escaped before `/`, so a slash produced by an escape is not escaped again. An empty segment list is `""`, the whole document. A value that is not an array returns `undefined`. A segment that is not a string or a finite number returns `undefined`.

## Examples

```ts
formatJSONPointer([]);
// ""
formatJSONPointer(["a/b", 0]);
// "/a~1b/0"
formatJSONPointer(["m~n"]);
// "/m~0n"
formatJSONPointer("a");
// undefined
formatJSONPointer([Number.NaN]);
// undefined
```

## Edge cases

`[]`: `""`.
`["a/b~c"]`: `"/a~1b~0c"`.
a string, `null`, or a plain object: `undefined`.
an array containing a symbol: `undefined`.
`NaN` or an infinity: `undefined`.

## Related

- [`parseObjectPath`](../parse-object-path/parse-object-path.md) Use it when you have path text and need segments.
- [`formatObjectPath`](../format-object-path/format-object-path.md) Use it when you have segments and need path text.
- [`parseJSONPointer`](../parse-json-pointer/parse-json-pointer.md) Use it when the text is an RFC 6901 pointer.
