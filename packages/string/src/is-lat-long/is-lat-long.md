# `isLatLong`

Reports whether `value` is a `latitude, longitude` pair.

## Import

```ts
import { isLatLong } from "@sgx4u/string";
```

## Signature

```ts
function isLatLong(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isLatLong("value");
// false
```

## Edge cases

A non-string returns `false`.

