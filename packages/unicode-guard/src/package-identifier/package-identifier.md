# `packageIdentifier`

Returns the public package name `@sgx4u/unicode-guard`.

## Import

```ts
import { packageIdentifier } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function packageIdentifier(): PackageIdentifier;
```

`PackageIdentifier` is the scoped package name.

## Parameters

The function takes no parameters.

## Examples

```ts
packageIdentifier();
// "@sgx4u/unicode-guard"
```

## Edge cases

The function takes no input and does not throw. It always returns `@sgx4u/unicode-guard`.
