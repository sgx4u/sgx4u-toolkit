# `isFQDN`

Reports whether `value` is a hostname, not a full URL.

## Import

```ts
import { isFQDN } from "@sgx4u/string";
```

## Signature

```ts
function isFQDN(value: unknown): boolean;
function isFQDN(options: IsFQDNOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `requireTopLevelDomain`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the name needs a dot and a top-level label of at least two letters, or a `xn--` punycode label.

### `allowUnderscore`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, `_` may appear inside a label.

### `allowWildcard`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, a single leading `*.` wildcard label is accepted.

## Examples

```ts
isFQDN("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when an option is present and is not a boolean.
