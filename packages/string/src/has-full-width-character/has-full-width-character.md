# `hasFullWidthCharacter`

Reports whether `value` contains a wide or fullwidth character.

## Import

```ts
import { hasFullWidthCharacter } from "@sgx4u/string";
```

## Signature

```ts
function hasFullWidthCharacter(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
hasFullWidthCharacter("あ");
// true
```

## Edge cases

ASCII text returns `false`. A non-string returns `false`.

