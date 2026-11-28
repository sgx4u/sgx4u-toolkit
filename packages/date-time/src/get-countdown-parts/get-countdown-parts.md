# `getCountdownParts`

Splits the time remaining until a target into countdown fields.

## Import

```ts
import { getCountdownParts } from "@sgx4u/date-time";
```

## Signature

```ts
function getCountdownParts(
    getCountdownPartsArguments: GetCountdownPartsArgumentsType,
): CountdownPartsType | undefined;
```

## Parameters

### `target`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The instant being counted down to.

### `largestUnit`

- **Type:** `"day" | "hour" | "minute" | "second"`
- **Required:** no
- **Default:** `"day"`
- **Meaning:** Days are 24-hour stretches of elapsed time.

### `now`

- **Type:** `DateInputType`
- **Required:** no
- **Default:** `Date.now()`, read on each call.
- **Meaning:** The instant to use instead of the current time.

## Examples

```ts
import { getCountdownParts } from "@sgx4u/date-time";

getCountdownParts({
    target: "2026-01-01T01:00:00Z",
    now: "2026-01-01T00:00:00Z",
    largestUnit: "hour",
}).hours;
// 1

getCountdownParts({
    target: "2026-01-02T00:00:00Z",
    now: "2026-01-01T00:00:00Z",
}).days;
// 1

getCountdownParts({
    target: "2026-01-01T00:00:00Z",
    now: "2026-01-01T01:00:00Z",
}).isComplete;
// true

getCountdownParts({
    target: "2026-01-01T00:00:01.500Z",
    now: "2026-01-01T00:00:00Z",
    largestUnit: "second",
}).milliseconds;
// 500
```

## Edge cases

Invalid `target` or `now` returns `undefined`. An unknown `largestUnit` throws.

## Related

- [`getRelativeTimeParts`](../get-relative-time-parts/get-relative-time-parts.md)
- [`getMillisecondsUntilNextUnit`](../get-milliseconds-until-next-unit/get-milliseconds-until-next-unit.md)
- [`millisecondsToDuration`](../milliseconds-to-duration/milliseconds-to-duration.md)
