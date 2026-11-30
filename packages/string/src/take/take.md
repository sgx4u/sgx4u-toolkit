# `take`

Returns the first `count` units of `value`, measured in `unit`.

## Import

```ts
import { take } from "@sgx4u/string";
```

## Signature

```ts
function take(options: TakeOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to read. A non-string returns `undefined`.

### `count`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** How many units to take or drop.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
take({ value: "hello", count: 2 });
// "he"
```

## Edge cases

A negative or non-integer `count`, or an unknown `unit`, throws `RangeError`. An option with the wrong type throws `TypeError`.

## Related

- [`drop`](../drop/drop.md) Removes units from the start.
- [`dropLast`](../drop-last/drop-last.md) Removes units from the end.
- [`takeLast`](../take-last/take-last.md) Keeps units from the end.
