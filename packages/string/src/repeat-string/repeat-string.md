# `repeatString`

Repeats `value` `count` times.

## Import

```ts
import { repeatString } from "@sgx4u/string";
```

## Signature

```ts
function repeatString(options: RepeatStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to repeat. A non-string returns `undefined` after `count` is checked.

### `count`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** How many times to repeat. Zero returns an empty string.

## Examples

```ts
repeatString({ value: "ab", count: 2 });
// "abab"
```

## Edge cases

A non-string `value` returns `undefined` after `count` is checked. A non-number `count` throws `TypeError`. A negative or non-integer `count` throws `RangeError`.
