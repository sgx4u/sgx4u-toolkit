# `listCircularPaths`

Lists the paths of edges that point at an ancestor.

## Import

```ts
import { listCircularPaths } from "@sgx4u/object";
```

## Signature

```ts
function listCircularPaths(
    listCircularPathsArguments: ListCircularPathsArgumentsType,
): string[];
function listCircularPaths(value: unknown): string[];
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to inspect. Primitives yield an empty array.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How cycle paths are formatted. An unknown style is read as `"dot"`. The function does not throw.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used when the style is `"dot"`. A value that is not a non-empty string is read as `"."`.

## Examples

```ts
const box: { self?: object } = {};
box.self = box;
listCircularPaths(box);
// ["self"]

listCircularPaths({ pathStyle: "json-pointer", value: box });
// ["/self"]
```

## Edge cases

Pass a value, or `{ value, pathStyle, pathDelimiter }`. The walk covers the same children as `forEachChild`. An unknown `pathStyle` is `"dot"`. Acyclic values and primitives return an empty array. The function does not throw for bad options or cycles, and it does not mutate the input.

The walk uses the same children as `forEachChild`. A child that is currently an ancestor is recorded and not entered. A shared reference that is not an ancestor is not a cycle. Primitives and acyclic values return `[]`.

PathsType default to dot form. `"json-pointer"` uses RFC 6901. An unknown `pathStyle` falls back to `"dot"`. A delimiter that is not a non-empty string falls back to `"."`.

Primitive, `null`, or an acyclic object: `[]`.
The same child stored on two keys: `[]`.
An array whose element is the array: `["[0]"]`.
Unknown `pathStyle`: Dot paths.
Two edges back to an ancestor: Both paths, in walk order.

## Related

- [`hasCircularReference`](../has-circular-reference/has-circular-reference.md) Use it when you only need a yes or no.
