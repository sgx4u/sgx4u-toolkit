# `normalizeDuration`

Balances a duration so smaller units do not overflow. `90` minutes becomes `1` hour and `30` minutes.

## Import

```ts
import { normalizeDuration } from "@sgx4u/date-time";
```

## Signature

```ts
function normalizeDuration(
    normalizeDurationArguments: NormalizeDurationArgumentsType,
): DurationType | undefined;
```

## Parameters

### `duration`

- **Type:** `DurationType`
- **Required:** yes
- **Default:**
- **Meaning:** The duration to balance.

### `largestUnit`

- **Type:** `TimeUnitType`
- **Required:** no
- **Default:** `"day"`
- **Meaning:** The largest unit the clock fields may carry into. Months and years are

### `relativeTo`

- **Type:** `DateInputType`
- **Required:** no
- **Default:**
- **Meaning:** The instant used when balancing on the calendar. Without it, a day is

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
normalizeDuration({ duration: { minutes: 90 } }); // { hours: 1, minutes: 30 }
normalizeDuration({ duration: { hours: 26 } }); // { days: 1, hours: 2 }
```

## Edge cases

Months and years are left as they are when `relativeTo` is omitted. A negative duration keeps its sign.

## Related

- [`addDurations`](../add-durations/add-durations.md)
- [`formatDurationCompact`](../format-duration-compact/format-duration-compact.md)
