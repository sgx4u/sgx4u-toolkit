# `padEnd`

Pads `value` on the right until it reaches `maximumLength` units.

## Import

```ts
import { padEnd } from "@sgx4u/string";
```

## Signature

```ts
function padEnd(options: PadEndOptionsType): string | undefined;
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
padEnd({ value: "a", maximumLength: 3 });
// "a  "
```

## Edge cases

A string that is already long enough is unchanged. Throws `RangeError` when `maximumLength` is negative or not an integer.

## Related

- [`pad`](../pad/pad.md) Pads both sides.
- [`padStart`](../pad-start/pad-start.md) Pads the start only.
