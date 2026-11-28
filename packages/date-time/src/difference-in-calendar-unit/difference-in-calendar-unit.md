# `differenceInCalendarUnit`

Counts calendar boundaries crossed between two instants.

## Import

```ts
import { differenceInCalendarUnit } from "@sgx4u/date-time";
```

## Signature

```ts
function differenceInCalendarUnit(
    differenceInCalendarUnitArguments: DifferenceInCalendarUnitArgumentsType,
): number | undefined;
```

## Parameters

### `later`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The end instant.

### `earlier`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The start instant.

### `unit`

- **Type:** `CalendarUnitType`
- **Required:** yes
- **Default:**
- **Meaning:** `"year"`, `"quarter"`, `"month"`, `"week"`, or `"day"`.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

### `weekStartsOn`

- **Type:** `WeekdayType`
- **Required:** no
- **Default:** `1`
- **Meaning:** ISO weekday number that starts the week. `1` is Monday.

## Examples

```ts
differenceInCalendarUnit({
    later: "2027-01-01T00:00:00Z",
    earlier: "2026-12-31T00:00:00Z",
    unit: "year",
    timeZone: "UTC",
});
// 1

differenceInCalendarUnit({
    later: "2026-02-01T00:00:00Z",
    earlier: "2026-01-31T00:00:00Z",
    unit: "month",
    timeZone: "UTC",
});
// 1

differenceInCalendarUnit({
    later: "2024-03-01T00:00:00Z",
    earlier: "2024-02-28T00:00:00Z",
    unit: "day",
    timeZone: "UTC",
});
// 2
```

## Edge cases

December 31 to January 1 is one year even though one calendar day passed. A unit other than `"year"`, `"quarter"`, `"month"`, `"week"`, or `"day"` throws `RangeError`. A date that is not usable returns `undefined`. The result is negative when `later` is before `earlier`. Weeks use `weekStartsOn`.

## Related

- [`differenceInUnit`](../difference-in-unit/difference-in-unit.md) counts whole units that fit between the instants.
- [`endOfUnit`](../end-of-unit/end-of-unit.md) returns the last millisecond of a unit.
- [`startOfUnit`](../start-of-unit/start-of-unit.md) returns the first millisecond of a unit.
