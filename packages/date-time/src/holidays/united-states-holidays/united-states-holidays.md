# `unitedStatesHolidays`

United States federal holidays for one year, as `{ date, name }`.

## Import

```ts
import { unitedStatesHolidays } from "@sgx4u/date-time/holidays/united-states";
```

## Signature

```ts
function unitedStatesHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined;
```

## Parameters

### `year`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The Gregorian year.

## Examples

```ts
import { unitedStatesHolidays } from "@sgx4u/date-time/holidays/united-states";

unitedStatesHolidays(2026);
```

## Edge cases

`date` is the observed day as `YYYY-MM-DD`. A Saturday holiday is the Friday before, and a Sunday holiday is the Monday after. A year that is not an integer returns `undefined`.

## Related

- [`isHoliday`](../../is-holiday/is-holiday.md)
- [`indiaHolidays`](../india-holidays/india-holidays.md)
