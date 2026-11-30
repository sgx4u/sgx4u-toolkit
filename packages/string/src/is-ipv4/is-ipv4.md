# `isIPv4`

Reports whether `value` is a dotted IPv4 address.

## Import

```ts
import { isIPv4 } from "@sgx4u/string";
```

## Signature

```ts
function isIPv4(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isIPv4("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isIP`](../is-ip/is-ip.md) Checks either IP version.
- [`isIPv6`](../is-ipv6/is-ipv6.md) Checks an IPv6 address.
- [`isIPRange`](../is-ip-range/is-ip-range.md) Checks CIDR notation.

