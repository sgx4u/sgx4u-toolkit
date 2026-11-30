# `isIPv6`

Reports whether `value` is an IPv6 address.

## Import

```ts
import { isIPv6 } from "@sgx4u/string";
```

## Signature

```ts
function isIPv6(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isIPv6("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isIP`](../is-ip/is-ip.md) Checks either IP version.
- [`isIPv4`](../is-ipv4/is-ipv4.md) Checks a dotted IPv4 address.
- [`isIPRange`](../is-ip-range/is-ip-range.md) Checks CIDR notation.

