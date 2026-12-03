---
"@sgx4u/unicode-guard": minor
---

Summary: First release of @sgx4u/unicode-guard, for finding, revealing, and stripping hidden Unicode characters and for detecting confusable and mixed-script text.

Added: `guardText` reports hidden characters and strips, detects, or escapes them. The default strip keeps emoji ZWJ sequences, the England, Scotland, and Wales flag tag sequences, valid emoji presentation selectors, VS17 through VS256 right after an ideograph, and ZWJ or ZWNJ in the UTS #39 joiner contexts. LRM, RLM, and ALM stay only when the text contains a right-to-left letter.

Added: `HiddenCharacterReason` names why a character is hidden: a tag, bidi control, directional mark, zero-width character, variation selector, control, private-use character, or noncharacter, and `"default-ignorable"` for every other `Default_Ignorable_Code_Point`, including U+00AD SOFT HYPHEN, U+034F, and the Hangul fillers. A leading U+FEFF is kept as a byte order mark.

Added: `findHiddenCharacters` lists hidden characters without changing the text. `stripHiddenCharacters` returns the text with hidden characters removed. `hasHiddenCharacters` reports whether a hidden character is present.

Added: `revealHiddenText` decodes ASCII hidden in tag characters outside an RGI emoji tag sequence, or returns `undefined` when there is none.

Added: `KeepPolicy` chooses which of those exceptions to keep. `createUnicodeGuard` returns the guard functions with `mode`, `keep`, and `normalize` bound as the defaults. Instances do not share option objects.

Added: `isRegisteredIdeographicVariation` and `stripUnregisteredIdeographicVariations` are exported from `@sgx4u/unicode-guard/ideographic-variation`. They check VS17 through VS256 against the Ideographic Variation Database of 2026-08-03, which the root entry does not import.

Added: `toConfusableSkeleton`, `areConfusable`, `getScripts`, and `isMixedScript` are exported from `@sgx4u/unicode-guard/confusables`. The skeleton is NFD, removal of default-ignorable characters, the Unicode 17.0.0 confusable mapping, then NFD again. `isMixedScript` is false for a single script and for the UTS #39 highly restrictive sets (Latin with Han and Hiragana and Katakana, Latin with Han and Bopomofo, Latin with Han and Hangul).

Fixed: `toConfusableSkeleton` and `areConfusable` remove default-ignorable characters after NFD and before the confusable mapping, as UTS #39 specifies, so `paypal` and `pay\u200Bpal` have the same skeleton.

Fixed: `guardText`, `findHiddenCharacters`, `stripHiddenCharacters`, `hasHiddenCharacters`, `createUnicodeGuard`, `getScripts`, and `isMixedScript` skip a script that the JavaScript engine's Unicode data does not know, and no longer throw `SyntaxError` on an engine older than Unicode 17.0, such as Node 22.12.

Changed: `stripHiddenCharacters` now writes a received function as `a function` or `a function named parse`, a plain object as `an object`, and other objects from their constructor name, such as `a Date`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `guardText` now throws `guardText: expected "options.mode" to be "strip", "detect", or "escape", but received a function named parse.` Other thrown errors in the package use the same shape, including paths such as `options.keep.emojiSequences`.
