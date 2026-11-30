# `hashObject`

Hashes the RFC 8785 canonical form of `value`.

## Import

```ts
import { hashObject } from "@sgx4u/object/hash";
```

## Signature

```ts
function hashObject(
    hashObjectArguments: HashObjectArgumentsType & { algorithm: "sha256" },
): Promise<string | undefined>;
function hashObject(
    hashObjectArguments: HashObjectArgumentsType & { algorithm?: "fnv1a64" },
): string | undefined;
function hashObject(
    hashObjectArguments: HashObjectArgumentsType,
): string | undefined | Promise<string | undefined>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to hash. It must be JSON.

### `algorithm`

- **Type:** `HashAlgorithmType`
- **Required:** no
- **Default:** `"fnv1a64"`
- **Meaning:** The digest algorithm.

## Examples

```ts
hashObject({ value: null });
// "5b9bc4ba528108e4"

hashObject({ value: { b: 1, a: 2 } });
hashObject({ value: { a: 2, b: 1 } });
// the same 16 character digest

await hashObject({ value: null, algorithm: "sha256" });
// 64 lowercase hex characters
```

## Edge cases

`"sha256"` uses `globalThis.crypto.subtle.digest`. That API is asynchronous, so this algorithm returns `Promise<string | undefined>` instead of a string. When SubtleCrypto is missing, the promise resolves to `undefined` and does not throw. `"fnv1a64"` is FNV-1a over the UTF-8 bytes of the canonical text. The offset basis is `0xcbf29ce484222325` and the prime is `0x100000001b3`. The hash is masked to 64 bits. It is a checksum, not a cryptographic digest. Omitted `algorithm` selects `"fnv1a64"` and returns a string. Both digests are lowercase hex: 16 characters for FNV-1a 64, 64 characters for SHA-256. A value that cannot be canonicalized returns `undefined`, or a promise of `undefined` for SHA-256. An unknown algorithm string throws `RangeError`. Any other algorithm value returns `undefined`.

`"fnv1a64"` is FNV-1a over the UTF-8 bytes of the canonical text. The offset basis is `0xcbf29ce484222325` and the prime is `0x100000001b3`. The hash is masked to 64 bits and written as 16 hex characters. It is a checksum, not a cryptographic digest.

`"sha256"` calls `globalThis.crypto.subtle.digest("SHA-256", bytes)` and writes 64 hex characters. The return type is `Promise<string | undefined>` even when the value is not JSON: the promise resolves to `undefined`. If `crypto.subtle.digest` is missing, the promise resolves to `undefined` and does not throw.

An unknown algorithm string throws `RangeError`, so a typo is visible. Any other algorithm value, such as a number, returns `undefined`.

Two objects with the same JSON data and different key order have the same digest, because the canonical form sorts keys.

`{ value: Number.NaN }`: `undefined`.
`{ value: Number.NaN, algorithm: "sha256" }`: a promise of `undefined`.
`algorithm: "md5"`: throws `RangeError`.
`algorithm: 1`: `undefined`.
SubtleCrypto is missing and the algorithm is `"sha256"`: a promise of `undefined`.
`hashObjectArguments` is not a plain object: throws `TypeError`.

Throws `TypeError` when `hashObjectArguments` is not a plain object.

## Related

- [`canonicalizeJSON`](../canonicalize-json/canonicalize-json.md) Use it when you need RFC 8785 text.
