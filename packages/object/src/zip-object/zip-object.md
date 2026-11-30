# `zipObject`

Builds an object by pairing keys and values at the same index.

## Import

```ts
import { zipObject } from "@sgx4u/object";
```

## Signature

```ts
function zipObject(
    zipObjectArguments: ZipObjectArgumentsType,
): ZippedObjectType | undefined;
```

## Parameters

### `keys`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** Property names, paired by index. A non-array makes `zipObject` return `undefined`. An entry that is not a string, number, or symbol is skipped.

### `values`

- **Type:** `readonly unknown[]`
- **Required:** no
- **Default:** omitted. Every key is set to `undefined`.
- **Meaning:** Values paired with `keys`. Extra values are ignored. A value that is not an array sets every key to `undefined`.

## Examples

```ts
zipObject({ keys: ["a", "b"], values: [1] });
// { a: 1, b: undefined }
```

## Edge cases

Extra keys are set to `undefined`. Extra values are ignored. When `values` is not an array, every key is set to `undefined`. Dangerous keys are skipped. The inputs are not mutated.

More keys than values: The extra keys are own properties set to `undefined`.
More values than keys: The extra values are ignored.
`values` is not an array: Every key is `undefined`.
A hole in `values`: That key is `undefined`.
`__proto__`, `prototype`, `constructor`: Skipped.
`keys` is not an array: `undefined`.
