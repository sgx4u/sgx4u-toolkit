import type { KeepPolicy } from "../guard-text/guard-text.type.js";

/** Options for {@link findHiddenCharacters}. */
export interface FindHiddenCharactersOptions {
    /**
     * Exceptions to the default removal policy.
     * @defaultValue the `KeepPolicy` defaults
     */
    keep?: KeepPolicy;
}
