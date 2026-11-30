---
"@sgx4u/date-time": patch
---

Summary: Yearly rules with BYYEARDAY list the named days of the year.

Fixed: `listRecurrenceOccurrences` expands `FREQ=YEARLY;BYYEARDAY` to the named days of the year, including negative values that count from 31 December. Day 100 of 2026 is 10 April, and a day that does not exist in that year is skipped. `getNextRecurrenceOccurrence` and `getPreviousRecurrenceOccurrence` use the same expansion. `byMonth` still limits the expanded days to those months.
