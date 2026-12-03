# `IpAddressDetector`

Finds IPv4 and IPv6 addresses and confirms each with `isIPv4` or `isIPv6` from `@sgx4u/string`.

## Import

```ts
import { IpAddressDetector } from "@sgx4u/redact";
```

## Signature

```ts
const IpAddressDetector: RedactionDetectorType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({
    text: "Host 192.0.2.1 and 2001:db8::1.",
    detectors: [IpAddressDetector],
}).text;
// "Host <IP_ADDRESS_1> and <IP_ADDRESS_2>."
```

## Edge cases

The entity type is `IP_ADDRESS`. An IPv4 octet over 255 or with a leading zero, a version string such as `v1.2.3.4`, and five dotted numbers are not matched. An IPv6 zone such as `%eth0` and a CIDR suffix are not part of a match. A clock time such as `12:30:45` and `std::vector` are not addresses. An IPv6 address with an IPv4 tail is found whole; its tail is also a candidate but loses as the shorter match.

## Related

- [`redact`](../redact/redact.md) resolves the overlap between an IPv6 address and its IPv4 tail.
