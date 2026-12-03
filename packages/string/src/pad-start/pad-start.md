# `padStart`

Pads `value` on the left until it reaches `maximumLength` units.

## Import

```ts
import { padStart } from "@sgx4u/string";
```

## Signature

```ts
function padStart(options: PadStartOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `maximumLength`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The length to reach, in the chosen unit.

### `padString`

- **Type:** `string`
- **Required:** no
- **Default:** `" "`
- **Meaning:** The `padString` value.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit used to measure the text.

## Examples

```ts
padStart({ value: "a", maximumLength: 3 });
// "  a"
```

## Edge cases

A string that is already long enough is unchanged. Throws `RangeError` when `maximumLength` is negative or not an integer.

## Related

- [`pad`](../pad/pad.md) Pads both sides.
- [`padEnd`](../pad-end/pad-end.md) Pads the end only.
