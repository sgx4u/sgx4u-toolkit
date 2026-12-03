# `isSemVer`

Reports whether `value` is a Semantic Versioning 2.0.0 version.

## Import

```ts
import { isSemVer } from "@sgx4u/string";
```

## Signature

```ts
function isSemVer(value: unknown): boolean;
function isSemVer(options: IsSemVerOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `allowPrefixV`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, one leading `v` or `V` is accepted.

## Examples

```ts
isSemVer("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when `allowPrefixV` is present and is not a boolean.
