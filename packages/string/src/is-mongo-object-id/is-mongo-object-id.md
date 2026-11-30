# `isMongoObjectId`

Reports whether `value` is a MongoDB ObjectId.

## Import

```ts
import { isMongoObjectId } from "@sgx4u/string";
```

## Signature

```ts
function isMongoObjectId(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isMongoObjectId("value");
// false
```

## Edge cases

A non-string returns `false`.

