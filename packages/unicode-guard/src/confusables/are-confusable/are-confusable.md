# `areConfusable`

Reports whether two different strings have the same confusable skeleton.

## Import

```ts
import { areConfusable } from "@sgx4u/unicode-guard/confusables";
```

## Signature

```ts
function areConfusable(options: AreConfusableOptions): boolean;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The first string.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The second string.

## Examples

```ts
areConfusable({ first: "a", second: "\u0430" });
// true

areConfusable({ first: "a", second: "a" });
// false
```

## Edge cases

Identical strings return `false` even though their skeletons match. Default-ignorable characters do not count toward the skeleton, so `paypal` and `pay\u200Bpal` are confusable. The comparison is symmetric. A non-object argument, or a non-string field, throws `TypeError`. The message names the argument and the received value.

## Related

- [`toConfusableSkeleton`](../to-confusable-skeleton/to-confusable-skeleton.md) returns the skeleton this function compares.
