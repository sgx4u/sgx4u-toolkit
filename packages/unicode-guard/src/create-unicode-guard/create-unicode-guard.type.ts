import type { FindHiddenCharactersOptions } from "../find-hidden-characters/find-hidden-characters.type.js";
import type {
    GuardTextOptions,
    GuardTextResult,
    KeepPolicy,
} from "../guard-text/guard-text.type.js";
import type { HasHiddenCharactersOptions } from "../has-hidden-characters/has-hidden-characters.type.js";
import type { StripHiddenCharactersOptions } from "../strip-hidden-characters/strip-hidden-characters.type.js";

/** Defaults bound by {@link createUnicodeGuard}. */
export interface UnicodeGuardOptions {
    /** Default `mode` for `guardText`. */
    mode?: GuardTextOptions["mode"];

    /** Default keep policy. */
    keep?: KeepPolicy;

    /** Default normalization for `guardText` and `stripHiddenCharacters`. */
    normalize?: GuardTextOptions["normalize"];
}

/**
 * The package functions with `mode`, `keep`, and `normalize` bound.
 *
 * `mode` applies to `guardText`. `stripHiddenCharacters` always strips.
 * `findHiddenCharacters` and `hasHiddenCharacters` always detect.
 * A value passed on a call replaces the bound value for that call.
 */
export interface UnicodeGuard {
    guardText: (text: string, options?: GuardTextOptions) => GuardTextResult;
    findHiddenCharacters: (
        text: string,
        options?: FindHiddenCharactersOptions,
    ) => GuardTextResult["removed"];
    stripHiddenCharacters: (
        text: string,
        options?: StripHiddenCharactersOptions,
    ) => string;
    hasHiddenCharacters: (
        text: string,
        options?: HasHiddenCharactersOptions,
    ) => boolean;
    revealHiddenText: (text: string) => string | undefined;
}
