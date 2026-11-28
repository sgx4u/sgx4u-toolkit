# `roundDuration`

Rounds a duration to a unit.

## Import

```ts
import { roundDuration } from "@sgx4u/date-time";
```

## Signature

```ts
function roundDuration(
    roundDurationArguments: RoundDurationArgumentsType,
): DurationType | undefined;
```

## Parameters

### `duration`

- **Type:** `DurationType`
- **Required:** yes
- **Default:**
- **Meaning:** The duration to round.

### `smallestUnit`

- **Type:** `TimeUnitType`
- **Required:** yes
- **Default:**
- **Meaning:** The unit the result is rounded to.

### `mode`

- **Type:** `"nearest" | "down" | "up"`
- **Required:** no
- **Default:** `"nearest"`
- **Meaning:** `"nearest"` rounds half away from zero. `"down"` moves toward zero.

### `relativeTo`

- **Type:** `DateInputType`
- **Required:** no
- **Default:**
- **Meaning:** The instant used when the duration contains months or years, or when

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
roundDuration({ duration: { minutes: 90 }, smallestUnit: "hour" });
// { hours: 2 }

roundDuration({
    duration: { minutes: 20 },
    smallestUnit: "hour",
    mode: "down",
});
// {}

roundDuration({ duration: { minutes: 20 }, smallestUnit: "hour", mode: "up" });
// { hours: 1 }

roundDuration({ duration: { minutes: -90 }, smallestUnit: "hour" });
// { hours: -2 }
```

## Edge cases

A result of zero is `{}`. A negative duration keeps its sign. Clock units and weeks use fixed lengths: a day is 24 hours and a week is 7 of those days. `smallestUnit` of `"year"`, `"quarter"`, or `"month"` needs `relativeTo`, and a missing one throws `RangeError`. An unknown `mode` throws `RangeError`.

When `relativeTo` is set, months and years use the length of one unit starting at that instant in `timeZone`. A daylight-saving transition inside that month or year changes the millisecond length used for the rounding.

## Related

- [`roundToUnit`](../round-to-unit/round-to-unit.md) rounds a date to a unit increment.
- [`durationToMilliseconds`](../duration-to-milliseconds/duration-to-milliseconds.md) measures a duration from an instant.
- [`normalizeDuration`](../normalize-duration/normalize-duration.md) balances a duration into larger units.
