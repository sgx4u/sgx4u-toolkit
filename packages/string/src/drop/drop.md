# `drop`

Removes `count` units from the start of `value`, measured in `unit`.

## Import

```ts
import { drop } from "@sgx4u/string";
```

## Signature

```ts
function drop(options: DropOptionsType): string | undefined;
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
drop({ value: "hello", count: 2 });
// "llo"
```

## Edge cases

A negative or non-integer `count`, or an unknown `unit`, throws `RangeError`. An option with the wrong type throws `TypeError`.

## Related

- [`dropLast`](../drop-last/drop-last.md) Removes units from the end.
- [`take`](../take/take.md) Keeps units from the start.
- [`takeLast`](../take-last/take-last.md) Keeps units from the end.
