# `getReadingTime`

Estimates how long `value` takes to read.

## Import

```ts
import { getReadingTime } from "@sgx4u/string";
```

## Signature

```ts
function getReadingTime(value: string): ReadingTimeType | undefined;
function getReadingTime(
    options: GetReadingTimeOptionsType,
): ReadingTimeType | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `wordsPerMinute`

- **Type:** `number`
- **Required:** no
- **Default:** 200
- **Meaning:** Words read in one minute.

## Examples

```ts
getReadingTime("one two");
// {"words":2,"minutes":0.01}
```

## Edge cases

A non-positive rate throws `RangeError`. Throws `TypeError` when `wordsPerMinute` is present and is not a number.
