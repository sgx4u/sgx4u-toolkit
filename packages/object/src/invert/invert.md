# `invert`

Swaps the keys and values of a plain object.

## Import

```ts
import { invert } from "@sgx4u/object";
```

## Signature

```ts
function invert(
    invertArguments: InvertArgumentsType & { duplicateValues: "array" },
): Record<string, string[]> | undefined;
function invert(
    invertArguments: InvertArgumentsType & {
        duplicateValues?: "last" | "first" | "throw";
    },
): Record<string, string> | undefined;
function invert(
    invertArguments: InvertArgumentsType,
): InvertResultType | undefined;
function invert(object: object): Record<string, string> | undefined;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary to invert. `null`, primitives, and arrays return `undefined`.

### `duplicateValues`

- **Type:** `DuplicateValuesType`
- **Required:** no
- **Default:** `"last"`
- **Meaning:** What to do when two values produce the same key.

## Examples

```ts
invert({ a: 1, b: 1, c: 2 });
// { "1": "b", "2": "c" }

invert({ object: { a: true, b: null }, duplicateValues: "array" });
// { true: ["a"], null: ["b"] }
```

## Edge cases

Pass the object, or `{ object, duplicateValues }`. The options form is recognized when the argument is a plain object that owns `object` and has no keys outside `object` and `duplicateValues`. A string, number, or symbol value becomes the new key. Every other value is keyed with `String(value)`. The stored value is the original key. `"last"` overwrites, `"first"` keeps the earliest key, `"array"` groups keys, and `"throw"` raises `RangeError`. Dangerous keys such as `"__proto__"` are skipped. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`"last"`: The later key overwrites. This is the default.
`"first"`: The earliest key stays.
`"array"`: Each inverted value maps to the original keys, in order.
`"throw"`: `RangeError` when two values produce the same key.

An unknown `duplicateValues` throws `RangeError`.

`null`, primitives, and arrays return `undefined`. The input is not mutated. A null-prototype object stays null-prototype.

A result key of `"__proto__"`, `"prototype"`, or `"constructor"` is skipped, including when `duplicateValues` is `"throw"`. A symbol value becomes a symbol key.

Throws `RangeError` when `duplicateValues` is unknown, or when it is `"throw"` and a key repeats.

## Related

- [`invertBy`](../invert-by/invert-by.md) Use it when a function chooses the group key.
