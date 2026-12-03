# `isIP`

Reports whether `value` is an IPv4 or IPv6 address.

## Import

```ts
import { isIP } from "@sgx4u/string";
```

## Signature

```ts
function isIP(value: unknown): boolean;
function isIP(options: IsIPOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `version`

- **Type:** `IPVersionType`
- **Required:** no
- **Default:** `"any"`
- **Meaning:** Address version to accept.

## Examples

```ts
isIP("127.0.0.1");
// true
```

## Edge cases

`isIPv4` and `isIPv6` are the shortcuts. Throws `TypeError` when `version` is not a number or a string. Throws `RangeError` when `version` is not `4`, `6`, or `"any"`.

## Related

- [`isIPv4`](../is-ipv4/is-ipv4.md) Checks a dotted IPv4 address.
- [`isIPv6`](../is-ipv6/is-ipv6.md) Checks an IPv6 address.
- [`isIPRange`](../is-ip-range/is-ip-range.md) Checks CIDR notation.
