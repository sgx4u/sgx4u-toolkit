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
