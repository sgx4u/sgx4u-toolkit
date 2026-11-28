# `getSeason`

Returns the season for a date.

## Import

```ts
import { getSeason } from "@sgx4u/date-time";
```

## Signature

```ts
function getSeason(
    getSeasonArguments: GetSeasonArgumentsType,
): SeasonType | undefined;
```

## Parameters

### `date`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The date to classify.

### `hemisphere`

- **Type:** `"northern" | "southern"`
- **Required:** no
- **Default:** `"northern"`
- **Meaning:** The southern hemisphere shifts the meteorological seasons by six months.

### `method`

- **Type:** `"meteorological" | "astronomical"`
- **Required:** no
- **Default:** `"meteorological"`
- **Meaning:** Meteorological seasons follow calendar months. Astronomical seasons

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
import { getSeason } from "@sgx4u/date-time";

getSeason({ date: "2026-07-01T00:00:00Z", timeZone: "UTC" });
// "summer"

getSeason({
    date: "2026-07-01T00:00:00Z",
    timeZone: "UTC",
    hemisphere: "southern",
});
// "winter"

getSeason({ date: "2026-03-01T00:00:00Z", timeZone: "UTC" });
// "spring"

getSeason({
    date: "2026-03-01T00:00:00Z",
    timeZone: "UTC",
    method: "astronomical",
});
// "winter"
```

## Edge cases

Northern meteorological seasons are spring in March through May, summer in June through August, autumn in September through November, and winter in December through February. Astronomical boundaries are about 20 March, 21 June, 22 September, and 21 December, accurate to about a day. An unknown hemisphere or method throws a `RangeError`.

## Related

- [`getQuarter`](../get-quarter/get-quarter.md)
- [`getSunTimes`](../get-sun-times/get-sun-times.md)
- [`getMoonPhase`](../get-moon-phase/get-moon-phase.md)
