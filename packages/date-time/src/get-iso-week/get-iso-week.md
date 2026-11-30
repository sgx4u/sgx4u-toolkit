# `getISOWeek`

Returns the ISO 8601 week number, from 1 through 53.

## Import

```ts
import { getISOWeek } from "@sgx4u/date-time";
```

## Signature

```ts
function getISOWeek(
    getIsoWeekArguments: GetISOWeekArgumentsType,
): number | undefined;
```

## Parameters

### `date`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The date to read.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
import { getISOWeek } from "@sgx4u/date-time";

getISOWeek({ date: "2026-01-01T00:00:00Z", timeZone: "UTC" });
// 1

getISOWeek({ date: "2025-12-31T00:00:00Z", timeZone: "UTC" });
// 1

getISOWeek({ date: "2023-01-01T00:00:00Z", timeZone: "UTC" });
// 52
```

## Edge cases

Invalid `date` returns `undefined`. Invalid `timeZone` throws.

## Related

- [`getISOWeekYear`](../get-iso-week-year/get-iso-week-year.md)
- [`getISOWeeksInYear`](../get-iso-weeks-in-year/get-iso-weeks-in-year.md)
- [`getWeekOfYear`](../get-week-of-year/get-week-of-year.md)
