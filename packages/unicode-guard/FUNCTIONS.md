# Function reference

Every export of `@sgx4u/unicode-guard`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object.

The confusable and mixed-script exports are on the `@sgx4u/unicode-guard/confusables` subpath, and the exact ideographic variation checks are on `@sgx4u/unicode-guard/ideographic-variation`. Neither is part of the root entry.

## Hidden characters

| Function                | Parameters                                                                                                                    | Returns                    | Description                                                               |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------- |
| `guardText`             | `text: string, options?: { mode?: GuardTextMode = "strip", keep?: KeepPolicy, normalize?: "NFC" \| "NFKC" \| false = false }` | `GuardTextResult`          | Reports hidden characters and strips, detects, or escapes them.           |
| `findHiddenCharacters`  | `text: string, options?: { keep?: KeepPolicy }`                                                                               | `RemovedHiddenCharacter[]` | Lists hidden characters without changing the text.                        |
| `stripHiddenCharacters` | `text: string, options?: { keep?: KeepPolicy, normalize?: "NFC" \| "NFKC" \| false = false }`                                 | `string`                   | Returns `text` with hidden characters removed.                            |
| `hasHiddenCharacters`   | `text: string, options?: { keep?: KeepPolicy }`                                                                               | `boolean`                  | Reports whether `text` contains a hidden character.                       |
| `revealHiddenText`      | `text: string`                                                                                                                | `string \| undefined`      | Decodes ASCII hidden in tag characters outside an RGI emoji tag sequence. |

`GuardTextMode` is `"strip" | "detect" | "escape"`.

`HiddenCharacterReason` is `"tag" | "bidi-control" | "directional-mark" | "zero-width" | "variation-selector" | "control" | "private-use" | "noncharacter" | "default-ignorable"`.

`RemovedHiddenCharacter` is `{ codePoint: number, index: number, reason: HiddenCharacterReason }`. `index` is the UTF-16 index in the input.

`GuardTextResult` is `{ text: string, removed: RemovedHiddenCharacter[] }`.

### `KeepPolicy`

```ts
interface KeepPolicy {
    emojiSequences?: boolean; // default true
    joinersInScripts?: boolean; // default true
    directionalMarksInRightToLeftText?: boolean; // default true
    bidiControls?: boolean; // default false
}
```

## `createUnicodeGuard`

```ts
function createUnicodeGuard(options?: UnicodeGuardOptions): UnicodeGuard;
```

### `mode`

- **Type:** `"strip" | "detect" | "escape"`
- **Default:** `"strip"`

### `keep`

- **Type:** `KeepPolicy`
- **Default:** the `KeepPolicy` defaults

### `normalize`

- **Type:** `"NFC" | "NFKC" | false`
- **Default:** `false`

`mode` is the default for `guardText`. `stripHiddenCharacters` always strips. `findHiddenCharacters` and `hasHiddenCharacters` always detect. `normalize` binds to `guardText` and `stripHiddenCharacters`. A defined field on a later call replaces the bound value. An omitted field, or one set to `undefined`, keeps the bound value.

## Confusables

Import these from `@sgx4u/unicode-guard/confusables`.

| Function               | Parameters                          | Returns    | Description                                                                      |
| ---------------------- | ----------------------------------- | ---------- | -------------------------------------------------------------------------------- |
| `toConfusableSkeleton` | `text: string`                      | `string`   | Returns the UTS #39 confusable skeleton of `text`.                               |
| `areConfusable`        | `{ first: string, second: string }` | `boolean`  | Reports whether two different strings have the same confusable skeleton.         |
| `getScripts`           | `text: string`                      | `string[]` | Returns the resolved script set of `text`, ignoring Common and Inherited.        |
| `isMixedScript`        | `text: string`                      | `boolean`  | Reports whether `text` mixes scripts beyond the UTS #39 highly restrictive sets. |

## Ideographic variation

Import these from `@sgx4u/unicode-guard/ideographic-variation`.

| Function                                 | Parameters         | Returns   | Description                                                                                                                   |
| ---------------------------------------- | ------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `isRegisteredIdeographicVariation`       | `sequence: string` | `boolean` | Reports whether `sequence` is one registered ideographic variation sequence.                                                  |
| `stripUnregisteredIdeographicVariations` | `text: string`     | `string`  | Returns `text` without ideographic variation selectors that do not form a registered sequence with the character before them. |
