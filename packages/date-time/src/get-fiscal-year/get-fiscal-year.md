# `getFiscalYear`

Returns the fiscal year label for a date.

## Import

```ts
import { getFiscalYear } from "@sgx4u/date-time";
```

## Signature

```ts
function getFiscalYear(
    getFiscalYearArguments: GetFiscalYearArgumentsType,
): number | undefined;
```

## Parameters

### `date`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The date to label.

### `fiscalYearStartMonth`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Month the fiscal year starts, from `1` through `12`. April is `4`.

### `fiscalYearLabel`

- **Type:** `"start-year" | "end-year"`
- **Required:** no
- **Default:** `"end-year"`
- **Meaning:** Which calendar year labels the fiscal year.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
import { getFiscalYear } from "@sgx4u/date-time";

getFiscalYear({
    date: "2026-04-01T00:00:00Z",
    fiscalYearStartMonth: 4,
    timeZone: "UTC",
});
// 2027

getFiscalYear({
    date: "2026-04-01T00:00:00Z",
    fiscalYearStartMonth: 4,
    fiscalYearLabel: "start-year",
    timeZone: "UTC",
});
// 2026

getFiscalYear({
    date: "2026-03-31T00:00:00Z",
    fiscalYearStartMonth: 4,
    timeZone: "UTC",
});
// 2026

getFiscalYear({
    date: "2026-06-01T00:00:00Z",
    fiscalYearStartMonth: 1,
    timeZone: "UTC",
});
// 2026
```

## Edge cases

Invalid `date` returns `undefined`. Missing or invalid fiscal options or `timeZone` throws.

## Related

- [`getFiscalQuarter`](../get-fiscal-quarter/get-fiscal-quarter.md)
- [`getFiscalYearInterval`](../get-fiscal-year-interval/get-fiscal-year-interval.md)
- [`getQuarter`](../get-quarter/get-quarter.md)
