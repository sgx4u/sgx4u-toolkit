# `isIPRange`

Reports whether `value` is CIDR notation.

## Import

```ts
import { isIPRange } from "@sgx4u/string";
```

## Signature

```ts
function isIPRange(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isIPRange("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isIP`](../is-ip/is-ip.md) Checks either IP version.
- [`isIPv4`](../is-ipv4/is-ipv4.md) Checks a dotted IPv4 address.
- [`isIPv6`](../is-ipv6/is-ipv6.md) Checks an IPv6 address.

