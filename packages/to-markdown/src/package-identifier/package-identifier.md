# `packageIdentifier`

Returns the public package name `@sgx4u/to-markdown`.

## Import

```ts
import { packageIdentifier } from "@sgx4u/to-markdown";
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
// "@sgx4u/to-markdown"
```

## Edge cases

The function takes no input and does not throw. It always returns `@sgx4u/to-markdown`.
