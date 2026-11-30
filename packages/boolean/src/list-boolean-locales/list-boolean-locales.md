# `listBooleanLocales`

Lists the language subtags that have yes/no words.

## Import

```ts
import { listBooleanLocales } from "@sgx4u/boolean";
```

## Signature

```ts
function listBooleanLocales(): string[];
```

## Parameters

`listBooleanLocales` takes no arguments.

## Examples

```ts
listBooleanLocales().includes("hi");
// true

listBooleanLocales().includes("en");
// true
```

## Edge cases

The result includes `"en"` and is sorted, so the first entry is `"ar"` and the last is `"zh"`. Each call returns a new array. Mutating that array does not change the next call. `listBooleanLocales` does not throw.

## Related

- [`getBooleanWords`](../get-boolean-words/get-boolean-words.md) returns the words for one of these subtags.
