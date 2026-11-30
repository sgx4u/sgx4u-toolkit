# `isMixedScript`

Reports whether `text` mixes scripts beyond the UTS #39 highly restrictive sets.

## Import

```ts
import { isMixedScript } from "@sgx4u/unicode-guard/confusables";
```

## Signature

```ts
function isMixedScript(text: string): boolean;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to test. Common and Inherited characters are ignored.

## Examples

```ts
isMixedScript("hello東京");
// false

isMixedScript("helloпривет");
// true
```

## Edge cases

A single script is not mixed. Latin together with Han, Hiragana, and Katakana is not mixed. Latin with Han and Bopomofo is not mixed. Latin with Han and Hangul is not mixed. Any other pair of scripts is mixed. An empty string and a digit string return `false`. Whole-script confusables are not detected. A non-string `text` throws `TypeError`.

## Related

- [`getScripts`](../get-scripts/get-scripts.md) returns the script names this check uses.
