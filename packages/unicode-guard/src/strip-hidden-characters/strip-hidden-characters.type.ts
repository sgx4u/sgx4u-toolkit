import type {
    GuardTextNormalization,
    KeepPolicy,
} from "../guard-text/guard-text.type.js";

/** Options for {@link stripHiddenCharacters}. */
export interface StripHiddenCharactersOptions {
    /**
     * Exceptions to the default removal policy.
     * @defaultValue the `KeepPolicy` defaults
     */
    keep?: KeepPolicy;

    /**
     * Unicode normalization form applied after stripping.
     * @defaultValue false
     */
    normalize?: GuardTextNormalization;
}
