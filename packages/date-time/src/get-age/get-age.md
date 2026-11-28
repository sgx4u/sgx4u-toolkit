# `getAge`

Returns the number of completed years since a birth date.

## Import

```ts
import { getAge } from "@sgx4u/date-time";
```

## Signature

```ts
function getAge(getAgeArguments: GetAgeArgumentsType): number | undefined;
```

## Parameters

### `birthDate`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The start of the age.

### `leapDayBirthdayInCommonYears`

- **Type:** `LeapDayBirthdayType`
- **Required:** no
- **Default:** `"march-1"`
- **Meaning:** Where a February 29 birthday is reached in a common year.

### `now`

- **Type:** `DateInputType`
- **Required:** no
- **Default:** `Date.now()`, read on each call.
- **Meaning:** The instant to use instead of the current time.

### `timeZone`

- **Type:** `string`
- **Required:** no
- **Default:** The system time zone, read on each call.
- **Meaning:** An IANA time zone name, `"UTC"`, or a fixed offset

## Examples

```ts
import { getAge } from "@sgx4u/date-time";

getAge({
    birthDate: "2000-02-29",
    now: "2021-03-01T00:00:00Z",
    timeZone: "UTC",
});
// 21

getAge({
    birthDate: "2000-02-29",
    now: "2021-02-28T00:00:00Z",
    timeZone: "UTC",
    leapDayBirthdayInCommonYears: "february-28",
});
// 21

getAge({
    birthDate: "2000-06-15",
    now: "2026-06-14T00:00:00Z",
    timeZone: "UTC",
});
// 25

getAge({
    birthDate: "2000-06-15",
    now: "2026-06-15T00:00:00Z",
    timeZone: "UTC",
});
// 26
```

## Edge cases

Invalid `birthDate`, `now`, or a birth after `now` returns `undefined`. Unknown `leapDayBirthdayInCommonYears` or an invalid `timeZone` throws.

## Related

- [`getAgeAsDuration`](../get-age-as-duration/get-age-as-duration.md)
- [`getNextAnniversary`](../get-next-anniversary/get-next-anniversary.md)
- [`isLeapYear`](../is-leap-year/is-leap-year.md)
