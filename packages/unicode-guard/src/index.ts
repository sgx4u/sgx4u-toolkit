/** Import one name and a bundler can drop the rest. */

export { createUnicodeGuard } from "./create-unicode-guard/create-unicode-guard.js";
export type {
    UnicodeGuard,
    UnicodeGuardOptions,
} from "./create-unicode-guard/create-unicode-guard.type.js";
export { findHiddenCharacters } from "./find-hidden-characters/find-hidden-characters.js";
export type { FindHiddenCharactersOptions } from "./find-hidden-characters/find-hidden-characters.type.js";
export { guardText } from "./guard-text/guard-text.js";
export type {
    GuardTextMode,
    GuardTextNormalization,
    GuardTextOptions,
    GuardTextResult,
    HiddenCharacterReason,
    KeepPolicy,
    RemovedHiddenCharacter,
} from "./guard-text/guard-text.type.js";
export { hasHiddenCharacters } from "./has-hidden-characters/has-hidden-characters.js";
export type { HasHiddenCharactersOptions } from "./has-hidden-characters/has-hidden-characters.type.js";
export { revealHiddenText } from "./reveal-hidden-text/reveal-hidden-text.js";
export { stripHiddenCharacters } from "./strip-hidden-characters/strip-hidden-characters.js";
export type { StripHiddenCharactersOptions } from "./strip-hidden-characters/strip-hidden-characters.type.js";
