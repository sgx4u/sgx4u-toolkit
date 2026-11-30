# `listRecurrenceOccurrences`

Lists occurrences inside an interval.

## Import

```ts
import { listRecurrenceOccurrences } from "@sgx4u/date-time/recurrence";
```

## Signature

```ts
function listRecurrenceOccurrences(
    listRecurrenceOccurrencesArguments: ListRecurrenceOccurrencesArgumentsType,
): Date[];
```

## Parameters

### `rule`

- **Type:** `RecurrenceRuleType`
- **Required:** yes
- **Default:**
- **Meaning:** The recurrence rule.

### `start`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The inclusive start of the half-open search window.

### `end`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The exclusive end of the half-open search window.

### `limit`

- **Type:** `number`
- **Required:** no
- **Default:** `1000`
- **Meaning:** The most occurrences that may be returned.

## Examples

```ts
import { listRecurrenceOccurrences } from "@sgx4u/date-time/recurrence";

listRecurrenceOccurrences({
    rule: {
        start: new Date("2026-11-26T09:00:00Z"),
        frequency: "daily",
        count: 2,
    },
    between: {
        start: new Date("2026-11-26T00:00:00Z"),
        end: new Date("2026-11-30T00:00:00Z"),
    },
}).map((date) => date.toISOString());
// ["2026-11-26T09:00:00.000Z", "2026-11-27T09:00:00.000Z"]

listRecurrenceOccurrences({
    rule: { start: new Date("2026-11-26T09:00:00Z"), frequency: "daily" },
    between: {
        start: new Date("2026-11-27T00:00:00Z"),
        end: new Date("2026-11-28T00:00:00Z"),
    },
    limit: 10,
}).length;
// 1
```

## Edge cases

`between` is half-open. Occurrences are generated on the wall clock in the rule's time zone. A floating rule is evaluated in UTC. A day that does not exist, such as 30 February, is skipped. A yearly rule with `byYearDay` expands those days of the year, including negative values that count from the end, and skips a day that does not exist in that year. `byMonth` limits the expanded days to those months. A weekly rule expands `byWeekday` inside the week that starts on `weekStart`, which defaults to Monday. More occurrences than `limit` throws a `RangeError`.

## Related

- [`getNextRecurrenceOccurrence`](../get-next-recurrence-occurrence/get-next-recurrence-occurrence.md)
- [`getPreviousRecurrenceOccurrence`](../get-previous-recurrence-occurrence/get-previous-recurrence-occurrence.md)
- [`isValidRecurrenceRule`](../is-valid-recurrence-rule/is-valid-recurrence-rule.md)
