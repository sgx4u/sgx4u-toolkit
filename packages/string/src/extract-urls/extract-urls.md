# `extractURLs`

Finds URLs in `value`.

## Import

```ts
import { extractURLs } from "@sgx4u/string";
```

## Signature

```ts
function extractURLs(value: unknown): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
extractURLs("see https://example.com");
```

## Edge cases

A trailing period is not part of the URL.

## Related

- [`isURL`](../is-url/is-url.md) Checks one URL.
- [`isDataURI`](../is-data-uri/is-data-uri.md) Checks a `data:` URL.

