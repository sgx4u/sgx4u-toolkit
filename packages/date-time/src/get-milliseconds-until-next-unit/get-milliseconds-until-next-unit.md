# `getMillisecondsUntilNextUnit`

Returns the delay until the next unit boundary.

## Import

```ts
import { getMillisecondsUntilNextUnit } from "@sgx4u/date-time";
```

## Signature

```ts
function getMillisecondsUntilNextUnit(
    getMillisecondsUntilNextUnitArguments: GetMillisecondsUntilNextUnitArgumentsType,
): number | undefined;
```

## Parameters

### `unit`

- **Type:** `TimeUnitType`
- **Required:** yes
- **Default:**
- **Meaning:** The boundary to wait for.

### `now`

- **Type:** `DateInputType`
- **Required:** no
- **Default:** `Date.now()`, read on each call.
- **Meaning:** The instant to use instead of the current time.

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
import { getMillisecondsUntilNextUnit } from "@sgx4u/date-time";

getMillisecondsUntilNextUnit({
    unit: "hour",
    now: "2026-01-01T00:00:00Z",
    timeZone: "UTC",
});
// 3600000

getMillisecondsUntilNextUnit({
    unit: "hour",
    now: "2026-01-01T00:30:00Z",
    timeZone: "UTC",
});
// 1800000

getMillisecondsUntilNextUnit({
    unit: "week",
    now: "2026-01-01T00:00:00Z",
    timeZone: "UTC",
    weekStartsOn: 1,
});
// 345600000
```

## Edge cases

The result is in `(0, unit length]`. At an exact boundary it is the full length of the following unit, never zero. Weeks start on `weekStartsOn`. An unknown unit throws a `RangeError`.

## Related

- [`getCountdownParts`](../get-countdown-parts/get-countdown-parts.md)
- [`getRelativeTimeParts`](../get-relative-time-parts/get-relative-time-parts.md)
- [`isSameUnit`](../is-same-unit/is-same-unit.md)
