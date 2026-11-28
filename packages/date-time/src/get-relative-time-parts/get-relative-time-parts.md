# `getRelativeTimeParts`

Returns the signed relative-time value and the unit that was chosen.

## Import

```ts
import { getRelativeTimeParts } from "@sgx4u/date-time";
```

## Signature

```ts
function getRelativeTimeParts(
    getRelativeTimePartsArguments: GetRelativeTimePartsArgumentsType,
): RelativeTimePartsType | undefined;
```

## Parameters

### `date`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The date to describe.

### `unit`

- **Type:** `"auto" | TimeUnitType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** `"auto"` picks the unit from the elapsed time. Weeks are never chosen automatically.

### `now`

- **Type:** `DateInputType`
- **Required:** no
- **Default:** `Date.now()`, read on each call.
- **Meaning:** The instant to use instead of the current time.

## Examples

```ts
import { getRelativeTimeParts } from "@sgx4u/date-time";

getRelativeTimeParts({
    date: "2026-01-01T03:00:00Z",
    now: "2026-01-01T00:00:00Z",
});
// { value: 3, unit: "hour" }

getRelativeTimeParts({
    date: "2026-01-01T00:00:00Z",
    now: "2026-01-01T03:00:00Z",
});
// { value: -3, unit: "hour" }

getRelativeTimeParts({
    date: "2026-01-08T00:00:00Z",
    now: "2026-01-01T00:00:00Z",
    unit: "week",
});
// { value: 1, unit: "week" }
```

## Edge cases

Negative means the past. `"auto"` never chooses weeks; pass `unit: "week"` to count weeks. An unknown unit throws a `RangeError`. The comparison is elapsed time, not a calendar-day name.

## Related

- [`getCountdownParts`](../get-countdown-parts/get-countdown-parts.md)
- [`isPast`](../is-past/is-past.md)
- [`isFuture`](../is-future/is-future.md)
