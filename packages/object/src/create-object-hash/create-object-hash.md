# `createObjectHash`

Builds a frozen hash API after validating `config`.

## Import

```ts
import { createObjectHash } from "@sgx4u/object/hash";
```

## Signature

```ts
function createObjectHash(config?: ObjectConfigType): ObjectHashType;
```

## Parameters

## Examples

```ts
const api = createObjectHash({ pathDelimiter: "." });

api.canonicalizeJSON({ b: 1, a: 2 });
// '{"a":2,"b":1}'
api.hashObject({ value: null });
// "5b9bc4ba528108e4"
```

## Edge cases

`config` must be a plain object when it is present. Unknown keys are ignored. `pathStyle`, `pathDelimiter`, `prototypeKeys`, `arrayMerge`, `circular`, `prototypes`, and the boolean flags are checked. `keyCase`, `emptyValues`, `locale`, and `maxDepth` are ignored so this subpath stays within its size limit. They do not change hashing. `pathDelimiter` must be a non-empty string when it is set.

omitted or `{}`: the frozen API.
`{ extra: 1 }`: the unknown key is ignored.
`null`, an array, or a number: throws `TypeError`.
`{ pathDelimiter: "" }`: throws `RangeError`.
`{ pathStyle: "nope" }`, `{ prototypeKeys: "nope" }`, or `{ arrayMerge: "nope" }`: throws `RangeError`.
`{ keyCase: "nope" }`, `{ emptyValues: ["nope"] }`, `{ locale: 1 }`, or `{ maxDepth: -1 }`: ignored.
