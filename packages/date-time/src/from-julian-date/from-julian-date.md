# `fromJulianDate`

Returns a date from an astronomical Julian Date.

## Import

```ts
import { fromJulianDate } from "@sgx4u/date-time";
```

## Signature

```ts
function fromJulianDate(julianDate: number): Date | undefined;
```

## Parameters

### `julianDate`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The Julian Date.

## Examples

```ts
fromJulianDate(2440587.5)?.toISOString();
// "1970-01-01T00:00:00.000Z"
```

## Edge cases

A non-finite `julianDate`, or a value outside the range `Date` can store, returns `undefined`. The result is rounded to the nearest millisecond, so a date converted with `toJulianDate` and back stays on the same millisecond for civil years 0 through 9999, where a Julian Date has sub-millisecond resolution.

## Related

- [`toJulianDate`](../to-julian-date/to-julian-date.md) writes the Julian Date of an instant.
