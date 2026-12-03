# `addBusinessHours`

Adds working time, skipping nights, weekends, and holidays.

## Import

```ts
import { addBusinessHours } from "@sgx4u/date-time";
```

## Signature

```ts
function addBusinessHours(
    addBusinessHoursArguments: AddBusinessHoursArgumentsType,
): Date | undefined;
```

## Parameters

### `date`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The start instant.

### `duration`

- **Type:** `DurationType`
- **Required:** yes
- **Default:**
- **Meaning:** Hours, minutes, seconds, or milliseconds.

### `workingDays`

- **Type:** `readonly WeekdayType[]`
- **Required:** no
- **Default:** `[1, 2, 3, 4, 5]`
- **Meaning:** ISO weekdays that count as business days. Every other weekday is a weekend.

### `holidays`

- **Type:** `readonly (ConfiguredHolidayType | DateInputType)[]`
- **Required:** no
- **Default:** `[]`
- **Meaning:** Dates that are closed.

### `businessHours`

- **Type:** `readonly TimeRangeType[]`
- **Required:** no
- **Default:** `[{ start: "09:00", end: "17:00" }]`
- **Meaning:** Working windows for a business day. An empty list means the whole day.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone.
- **Meaning:** IANA time zone or fixed offset the calendar uses.

## Examples

```ts
addBusinessHours({
    date: "2026-11-26T16:00:00Z",
    duration: { hours: 2 },
    timeZone: "UTC",
})?.toISOString();
// "2026-11-27T10:00:00.000Z"
```

## Edge cases

Only clock units are accepted; calendar units throw `RangeError`. A start outside working hours begins at the next opening when the duration is positive, or at the end of the previous opening when it is negative. A bad `date` or `duration` returns `undefined`. Invalid `workingDays`, `businessHours`, or `timeZone` throws. When no business day exists within the safety cap, the call throws `RangeError`. A window is read on the wall clock. A boundary that a clock change skips moves to the end of the gap, so a window inside the gap is empty. A boundary in a repeated hour is its earlier occurrence.

## Related

- [`addBusinessDays`](../add-business-days/add-business-days.md) moves by whole business days.
- [`differenceInBusinessHours`](../difference-in-business-hours/difference-in-business-hours.md) measures elapsed working time.
