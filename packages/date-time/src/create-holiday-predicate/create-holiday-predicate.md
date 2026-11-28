# `createHolidayPredicate`

Builds a holiday predicate that caches each year the first time it is asked.

## Import

```ts
import { createHolidayPredicate } from "@sgx4u/date-time";
```

## Signature

```ts
function createHolidayPredicate(
    createHolidayPredicateArguments: CreateHolidayPredicateArgumentsType,
): (date: Date) => boolean;
```

## Parameters

### `rules`

- **Type:** `readonly HolidayRuleType[]`
- **Required:** yes
- **Default:**
- **Meaning:** The holiday rules.

### `matchObservedDate`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Match the observed substitute day. When false, only the original date matches.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
const isIndianHoliday = createHolidayPredicate({
    rules: [
        { name: "Republic Day", date: { kind: "fixed", month: 1, day: 26 } },
    ],
    timeZone: "Asia/Kolkata",
});
isIndianHoliday(new Date("2026-01-25T18:30:00Z")); // true
```

## Edge cases

`rules` that is not an array throws `TypeError`. An unusable `timeZone` throws `RangeError`. The predicate is suitable for `BusinessCalendarType.holidays`.

## Related

- [`getHoliday`](../get-holiday/get-holiday.md) looks up one holiday on a date.
- [`isHoliday`](../is-holiday/is-holiday.md) reports whether a date is a holiday.
