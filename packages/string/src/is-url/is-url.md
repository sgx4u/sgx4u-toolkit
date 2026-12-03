# `isURL`

Reports whether `value` is a URL the platform parser accepts.

## Import

```ts
import { isURL } from "@sgx4u/string";
```

## Signature

```ts
function isURL(value: unknown): boolean;
function isURL(options: IsURLOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `protocols`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:** `["http", "https"]`
- **Meaning:** Protocol names that are accepted, without a trailing colon. Comparison is case-insensitive. A trailing colon on an entry is ignored.

### `requireProtocol`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, `value` must already include a protocol. When `false`, a value that `URL` cannot parse is tried again with `https://` in front. The allow-list is then applied to the URL that parsed.

### `requireTopLevelDomain`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the hostname needs a dot and a top-level label. IP addresses are not given a pass by this flag. Use `allowIP`.

### `allowLocalhost`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, the hostname `localhost` is accepted.

### `allowCredentials`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, a username or password in the URL is accepted.

### `allowIP`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, an IPv4 or IPv6 hostname is accepted. This bypasses the top-level-domain requirement for that host.

## Examples

```ts
isURL("https://example.com");
```

## Edge cases

Credentials are rejected unless `allowCredentials` is true. Localhost is rejected unless `allowLocalhost` is true. Throws `TypeError` when an option has the wrong type, including a `protocols` value that is not an array of strings. Throws `RangeError` when a protocol name is empty.

## Related

- [`extractURLs`](../extract-urls/extract-urls.md) Finds URLs inside a larger string.
- [`isDataURI`](../is-data-uri/is-data-uri.md) Checks a `data:` URL.
