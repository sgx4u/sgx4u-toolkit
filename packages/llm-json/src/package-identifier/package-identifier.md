# `packageIdentifier`

Returns the public package name `@sgx4u/llm-json`.

## Import

```ts
import { packageIdentifier } from "@sgx4u/llm-json";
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
// "@sgx4u/llm-json"
```

## Edge cases

The function takes no input and does not throw. It always returns `@sgx4u/llm-json`.
