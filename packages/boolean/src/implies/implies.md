# `implies`

Reports whether `antecedent` implies `consequent`.

## Import

```ts
import { implies } from "@sgx4u/boolean";
```

## Signature

```ts
function implies(input: ImpliesInputType): boolean | undefined;
```

## Parameters

### `antecedent`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The condition. When this is `false`, the implication is `true`. A non-boolean returns `undefined`.

### `consequent`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The result required when `antecedent` is `true`. A non-boolean returns `undefined`.

## Examples

```ts
implies({ antecedent: false, consequent: false });
// true

implies({ antecedent: true, consequent: false });
// false
```

## Edge cases

The result is `!antecedent || consequent` when both values are primitive booleans. A false antecedent makes the result `true` for either boolean consequent. A missing field, or a value such as `1`, returns `undefined`. `implies` throws `TypeError` when the argument is not a non-null object, including `null` and a primitive. An array is an object whose fields are missing, so `implies([])` returns `undefined` instead of throwing.

## Related

- [`impliesPass`](../implies-pass/implies-pass.md) is the same relation for two predicates, and it skips `consequent` when `antecedent` is false.
