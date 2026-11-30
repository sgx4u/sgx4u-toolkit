# `findClosestDateIndex`

Returns the index of the candidate nearest to a target.

## Import

```ts
import { findClosestDateIndex } from "@sgx4u/date-time";
```

## Signature

```ts
function findClosestDateIndex(
    findClosestDateIndexArguments: FindClosestDateIndexArgumentsType,
): number | undefined;
```

## Parameters

### `target`

- **Type:** `DateInputType`
- **Required:** yes
- **Default:**
- **Meaning:** The instant to approach.

### `candidates`

- **Type:** `readonly DateInputType[]`
- **Required:** yes
- **Default:**
- **Meaning:** The dates to search.

## Examples

```ts
findClosestDateIndex({
    target: "2024-01-01T12:00:00Z",
    candidates: ["2024-01-02T00:00:00Z", "2024-01-01T00:00:00Z"],
});
// 1

findClosestDateIndex({ target: "2024-01-01T00:00:00Z", candidates: [] });
// -1
```

## Edge cases

On a tie the earlier candidate wins. Equal candidates keep the first index. An empty list returns `-1`. A value that is not a real date returns `undefined`. A value of `candidates` that is not an array returns `undefined`.

## Related

- [`findClosestDate`](../find-closest-date/find-closest-date.md) returns the date at that index.
- [`getEarliestDate`](../get-earliest-date/get-earliest-date.md) returns the earliest instant in a list.
