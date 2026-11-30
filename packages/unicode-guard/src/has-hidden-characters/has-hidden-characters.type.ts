import type { KeepPolicy } from "../guard-text/guard-text.type.js";

/** Options for {@link hasHiddenCharacters}. */
export interface HasHiddenCharactersOptions {
    /**
     * Exceptions to the default removal policy.
     * @defaultValue the `KeepPolicy` defaults
     */
    keep?: KeepPolicy;
}
