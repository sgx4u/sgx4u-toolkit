---
"@sgx4u/string": minor
---

Summary: Grapheme-safe string helpers for case, width, validation, encoding, and formatting, with no runtime dependencies.

Fixed: `getInitials` uppercases with the `locale` option, so Turkish `i` becomes `İ`.

Added: `createString` binds locale, unit, case, slug, truncation, mask, collation, and template defaults for the 212 root functions.
`transliterate`, `slugifyTransliterated`, and `createTransliterate` map Latin, Greek, Cyrillic, Arabic, Hebrew, and Devanagari on `@sgx4u/string/transliterate`.
`escapeHTMLEntities`, `unescapeHTMLEntities`, and `createHTMLEntities` encode named entities on `@sgx4u/string/html-entities`. The default level is HTML5.
`isPostalCode`, `listPostalCodeCountries`, `isVAT`, and `listVATCountries` check postal codes and VAT numbers on `@sgx4u/string/validators/locale`.
Added: `LocaleArgumentType` is exported from `@sgx4u/string` and `@sgx4u/string/transliterate`. The option types already used it.
Added: `QuoteStyleType`, `UnquoteStringOptionsType`, `CountSentencesOptionsType`, `FindClosestMatchesOptionsType`, `DoubleMetaphoneCodeType`, `GetExcerptOptionsType`, `GetIndefiniteArticleOptionsType`, `GetInitialsOptionsType`, `PluralCategoryType`, `GetReadingTimeOptionsType`, `HashAlgorithmType`, `IsHashOptionsType`, `IsPluralOptionsType`, `IsSingularOptionsType`, `IsStrongPasswordOptionsType`, and `SoundsAlikeAlgorithmType` are exported from `@sgx4u/string`.
Added: `HTMLEntitiesConfigType`, `HTMLEntitiesToolkitType`, `HtmlEntityLevelType`, and `UnescapeHTMLEntitiesOptionsType` are exported from `@sgx4u/string/html-entities`.
Added: `TransliterateToolkitType` is exported from `@sgx4u/string/transliterate`.
Fixed: `getDamerauLevenshteinDistance` returns the unrestricted Damerau-Levenshtein distance. Text inserted between a swapped pair is now counted once, so `"ca"` to `"abc"` is 2 instead of 3, and the distance obeys the triangle inequality. `getLevenshteinDistance` and `getDamerauLevenshteinDistance` skip the prefix and suffix both strings share, so equal or nearly equal long strings no longer take time proportional to the product of their lengths.

Fixed: `countSentences` and `getInitials` accept a locale list, which the functions already honored at runtime.
Changed: `FUNCTIONS.md` ships in the published package.

Fixed: `toPunycode` and `fromPunycode` apply NFKC and lowercase before validation, so an NFD label such as `"mu\u0308nchen"` becomes `"xn--mnchen-3ya"` and a fullwidth label such as `"ｅｘａｍｐｌｅ"` becomes `"example"`. An encoded label longer than 63 characters, or a domain longer than 253, returns `undefined`.

Fixed: `toPunycode` encodes each label with the package punycode encoder, so a numeric label such as `"3"` stays `"3"` instead of becoming `"0.0.0.3"`.

Added: `tokenizeHTML` and `parseHTMLFragment` on `@sgx4u/string/html-parser`. `tokenizeHTML` returns a lazy generator of start-tag, end-tag, text, comment, and doctype tokens with UTF-16 offsets and decoded text and attribute values. `parseHTMLFragment` returns a tree of plain element, text, and comment nodes built without recursion, with `maximumDepth` defaulting to 512. A non-string returns `undefined`.
Added: `getHTMLAttributeURLScheme` on `@sgx4u/string/html-parser` returns the lowercase scheme of an HTML attribute URL, or `undefined` for a relative URL. It ignores leading control characters and spaces and removes tabs and line breaks, as a browser does, so `"java\tscript:"` is `"javascript"`. A non-string throws a `TypeError`.
Added: `HTMLTokenType`, `HTMLAttributeType`, `HTMLNodeType`, `HTMLFragmentType`, and `ParseHTMLFragmentOptionsType` are exported from `@sgx4u/string/html-parser`.
Fixed: `unescapeHTMLEntities` decodes the longest legacy name at the start of an unknown name that ends in `;`, as browsers do, so `"&notit;"` becomes `"¬it;"` and `"&ampx;"` becomes `"&x;"`. They were left unchanged.
Changed: `unescapeHTMLEntities` decodes numeric references as browsers do at every level. `&#0;`, a surrogate, or a value above `U+10FFFF` becomes `U+FFFD` instead of staying as written, and `&#128;` through `&#159;` are remapped to Windows-1252, so `"&#x80;"` becomes `"€"` instead of `"\u0080"`. Unmapped C1 code points, noncharacters, and other controls are kept. The `unescapeHTMLEntities` function returned by `createHTMLEntities` changes the same way.

Changed: `getOrdinal` and `toLowerCase` now write a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `an Error`. Other thrown errors that name a received value use the same labels. A bigint is still written as `1n`.

Changed: `toLowerCase` now throws `toLowerCase: expected "locale" to be a non-empty string, but received "".` Other thrown errors in the package use the same shape, including element paths such as `locale[0]` and config paths such as `config.locale` on `createString`.
