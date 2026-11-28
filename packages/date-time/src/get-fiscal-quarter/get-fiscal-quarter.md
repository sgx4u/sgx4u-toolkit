# `getFiscalQuarter`

Returns the quarter inside the fiscal year, from 1 through 4.

## Import

```ts
import { getFiscalQuarter } from "@sgx4u/date-time";
```

## Signature

```ts
function getFiscalQuarter(
    getFiscalQuarterArguments: GetFiscalQuarterArgumentsType,
): 1 | 2 | 3 | 4 | undefined;
```

## Parameters

### `date`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The date to read.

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
import { getFiscalQuarter } from "@sgx4u/date-time";

getFiscalQuarter({
    date: "2026-04-01T00:00:00Z",
    fiscalYearStartMonth: 4,
    timeZone: "UTC",
});
// 1

getFiscalQuarter({
    date: "2026-07-01T00:00:00Z",
    fiscalYearStartMonth: 4,
    timeZone: "UTC",
});
// 2

getFiscalQuarter({
    date: "2026-03-31T00:00:00Z",
    fiscalYearStartMonth: 4,
    timeZone: "UTC",
});
// 4
```

## Edge cases

Invalid `date` returns `undefined`. Missing or invalid `fiscalYearStartMonth`, `fiscalYearLabel`, or `timeZone` throws.

## Related

- [`getFiscalYear`](../get-fiscal-year/get-fiscal-year.md)
- [`getFiscalYearInterval`](../get-fiscal-year-interval/get-fiscal-year-interval.md)
- [`getQuarter`](../get-quarter/get-quarter.md)
