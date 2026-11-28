# `getIntervalDuration`

Returns the length of an interval as a duration.

## Import

```ts
import { getIntervalDuration } from "@sgx4u/date-time";
```

## Signature

```ts
function getIntervalDuration(
    getIntervalDurationArguments: GetIntervalDurationArgumentsType,
): DurationType | undefined;
```

## Parameters

### `interval`

- **Type:** `IntervalType`
- **Required:** yes
- **Default:**
- **Meaning:** The half-open interval.

### `largestUnit`

- **Type:** `TimeUnitType`
- **Required:** no
- **Default:** `"day"`
- **Meaning:** The largest unit in the result.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
import { getIntervalDuration } from "@sgx4u/date-time";

getIntervalDuration({
    interval: {
        start: new Date(0),
        end: new Date(90 * 60 * 1000),
    },
});
// { hours: 1, minutes: 30 }

getIntervalDuration({
    interval: {
        start: new Date("2026-01-01T00:00:00Z"),
        end: new Date("2026-01-03T00:00:00Z"),
    },
    timeZone: "UTC",
});
// { days: 2 }

getIntervalDuration({
    interval: {
        start: new Date("2026-01-01T00:00:00Z"),
        end: new Date("2026-01-03T00:00:00Z"),
    },
    timeZone: "UTC",
    largestUnit: "hour",
});
// { hours: 48 }
```

## Edge cases

An invalid `interval` returns `undefined`. Unknown `largestUnit` or invalid `timeZone` throws.

## Related

- [`getIntervalGaps`](../get-interval-gaps/get-interval-gaps.md)
- [`millisecondsToDuration`](../milliseconds-to-duration/milliseconds-to-duration.md)
- [`listDatesInInterval`](../list-dates-in-interval/list-dates-in-interval.md)
