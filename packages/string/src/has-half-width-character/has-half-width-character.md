# `hasHalfWidthCharacter`

Reports whether `value` contains a halfwidth character.

## Import

```ts
import { hasHalfWidthCharacter } from "@sgx4u/string";
```

## Signature

```ts
function hasHalfWidthCharacter(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
hasHalfWidthCharacter("ｱ");
// true
```

## Edge cases

ASCII and fullwidth hiragana return `false`.

