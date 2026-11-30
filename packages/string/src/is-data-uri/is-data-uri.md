# `isDataURI`

Reports whether `value` is a `data:` URL.

## Import

```ts
import { isDataURI } from "@sgx4u/string";
```

## Signature

```ts
function isDataURI(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isDataURI("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isURL`](../is-url/is-url.md) Checks one URL.
- [`extractURLs`](../extract-urls/extract-urls.md) Finds URLs inside a larger string.

