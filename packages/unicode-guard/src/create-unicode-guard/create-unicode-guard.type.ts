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
    /**
     * Default `mode` for `guardText`. The other methods keep their own modes.
     * @defaultValue "strip"
     */
    mode?: GuardTextOptions["mode"];

    /**
     * Default keep policy, copied at creation.
     * @defaultValue emoji sequences, script joiners, and directional marks in right-to-left text kept; bidi controls removed
     */
    keep?: KeepPolicy;

    /**
     * Default normalization for `guardText` and `stripHiddenCharacters`.
     * @defaultValue false
     */
    normalize?: GuardTextOptions["normalize"];
}

/**
 * The package functions with `mode`, `keep`, and `normalize` bound.
 *
 * `mode` applies to `guardText`. `stripHiddenCharacters` always strips.
 * `findHiddenCharacters` and `hasHiddenCharacters` always detect.
 * A defined field on a call replaces the bound value for that call.
 * An omitted field, or one set to `undefined`, keeps the bound value.
 */
export interface UnicodeGuard {
    /** `guardText` with the bound defaults. A defined call field replaces the bound value. */
    guardText: (text: string, options?: GuardTextOptions) => GuardTextResult;
    /** Lists hidden characters. Always uses detect mode. */
    findHiddenCharacters: (
        text: string,
        options?: FindHiddenCharactersOptions,
    ) => GuardTextResult["removed"];
    /** Strips hidden characters. Ignores a bound `mode` of `"detect"` or `"escape"`. */
    stripHiddenCharacters: (
        text: string,
        options?: StripHiddenCharactersOptions,
    ) => string;
    /** Reports whether any hidden character would be removed. */
    hasHiddenCharacters: (
        text: string,
        options?: HasHiddenCharactersOptions,
    ) => boolean;
    /** Decodes tag-character smuggling. Takes no bound options. */
    revealHiddenText: (text: string) => string | undefined;
}
