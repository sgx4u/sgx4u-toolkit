# `getPreviousRecurrenceOccurrence`

Returns the previous occurrence of a rule.

## Import

```ts
import { getPreviousRecurrenceOccurrence } from "@sgx4u/date-time/recurrence";
```

## Signature

```ts
function getPreviousRecurrenceOccurrence(
    getPreviousRecurrenceOccurrenceArguments: GetNextRecurrenceOccurrenceArgumentsType,
): Date | undefined;
```

## Parameters

### `rule`

- **Type:** `RecurrenceRuleType`
- **Required:** yes
- **Default:**
- **Meaning:** The recurrence rule.

### `includeNow`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether an occurrence exactly at `now` counts.

### `now`

- **Type:** `DateInputType`
- **Required:** no
- **Default:** `Date.now()`, read on each call.
- **Meaning:** The instant to use instead of the current time.

## Examples

```ts
import { getPreviousRecurrenceOccurrence } from "@sgx4u/date-time/recurrence";

getPreviousRecurrenceOccurrence({
    rule: { start: new Date("2026-11-26T09:00:00Z"), frequency: "daily" },
    now: "2026-11-28T09:00:00Z",
})?.toISOString();
// "2026-11-27T09:00:00.000Z"

getPreviousRecurrenceOccurrence({
    rule: { start: new Date("2026-11-26T09:00:00Z"), frequency: "daily" },
    now: "2026-11-27T09:00:00Z",
    includeNow: true,
})?.toISOString();
// "2026-11-27T09:00:00.000Z"

getPreviousRecurrenceOccurrence({
    rule: { start: new Date("2026-11-26T09:00:00Z"), frequency: "daily" },
    now: "2026-11-26T09:00:00Z",
})?.toISOString();
// undefined
```

## Edge cases

`includeNow` defaults to `false`, so an occurrence at `now` is skipped and the previous one is returned. The result is `undefined` when nothing in the rule falls before `now`, which includes the start instant itself when `includeNow` is `false`. A floating rule is evaluated in UTC. A yearly rule with `byYearDay` expands those days of the year, the same way [`listRecurrenceOccurrences`](../list-recurrence-occurrences/list-recurrence-occurrences.md) does.

## Related

- [`getNextRecurrenceOccurrence`](../get-next-recurrence-occurrence/get-next-recurrence-occurrence.md)
- [`listRecurrenceOccurrences`](../list-recurrence-occurrences/list-recurrence-occurrences.md)
- [`isValidRecurrenceRule`](../is-valid-recurrence-rule/is-valid-recurrence-rule.md)
