# `toFilename`

Turns `value` into one safe file name.

## Import

```ts
import { toFilename } from "@sgx4u/string";
```

## Signature

```ts
function toFilename(value: string): string;
function toFilename(options: ToFilenameOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The file name to clean. This should be a base name, not a path.

### `replacement`

- **Type:** `string`
- **Required:** no
- **Default:** `"-"`
- **Meaning:** Text written in place of a run of reserved or control characters. Reserved and control characters inside the replacement are removed so the result stays one safe segment. When that leaves the replacement empty, those characters are deleted.

### `maximumLength`

- **Type:** `number`
- **Required:** no
- **Default:** 255
- **Meaning:** Maximum number of graphemes in the result. The length counts graphemes, not bytes. It must be an integer of at least 1 so the empty-name placeholder `_` can fit.

## Examples

```ts
toFilename("a/b?.txt");
// "a-b-.txt"
```

## Edge cases

`CON` becomes `CON_`. An empty result becomes `_`. An option with the wrong type throws `TypeError`. A `maximumLength` below 1 or not an integer throws `RangeError`.
