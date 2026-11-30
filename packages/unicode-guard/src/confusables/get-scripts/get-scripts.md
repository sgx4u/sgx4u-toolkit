# `getScripts`

Returns the resolved script set of `text`, ignoring Common and Inherited.

## Import

```ts
import { getScripts } from "@sgx4u/unicode-guard/confusables";
```

## Signature

```ts
function getScripts(text: string): string[];
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text whose scripts are resolved from `Script_Extensions`.

## Examples

```ts
getScripts("ねガ");
// ["Hiragana", "Katakana"]

getScripts("hello");
// ["Latin"]
```

## Edge cases

Names are Unicode Script long names, sorted. Digits and other Common characters add no script, so `"123"` returns an empty array. A mixed string lists every explicit script that appears. A combining mark is not a second script when the letters it sits on already share one. A non-string `text` throws `TypeError`.

## Related

- [`isMixedScript`](../is-mixed-script/is-mixed-script.md) reports whether that set is outside the highly restrictive combinations.
