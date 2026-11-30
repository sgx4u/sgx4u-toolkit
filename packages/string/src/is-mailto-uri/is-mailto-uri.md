# `isMailtoURI`

Reports whether `value` is a `mailto:` URL with an address-shaped path.

## Import

```ts
import { isMailtoURI } from "@sgx4u/string";
```

## Signature

```ts
function isMailtoURI(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isMailtoURI("value");
// false
```

## Edge cases

A non-string returns `false`.

