/** Why a character was reported by the hidden-character scan. */
export type HiddenCharacterReason =
    | "tag"
    | "bidi-control"
    | "directional-mark"
    | "zero-width"
    | "variation-selector"
    | "control"
    | "private-use"
    | "noncharacter"
    | "default-ignorable";

/** What the scan does with each hidden character. */
export type GuardTextMode = "strip" | "detect" | "escape";

/** Normalization applied to strip and escape output. `false` leaves it alone. */
export type GuardTextNormalization = "NFC" | "NFKC" | false;

/**
 * Which hidden characters the scan keeps.
 *
 * Omitted fields use the defaults. A field set to `false` removes that
 * exception.
 */
export interface KeepPolicy {
    /**
     * Keep emoji ZWJ sequences, RGI flag tag sequences, keycaps, and emoji
     * presentation selectors.
     * @defaultValue true
     */
    emojiSequences?: boolean;

    /**
     * Keep ZWNJ and ZWJ that match UTS #39 §3.1.1 rules A1, A2, and B.
     * @defaultValue true
     */
    joinersInScripts?: boolean;

    /**
     * Keep LRM, RLM, and ALM when the text contains a right-to-left script.
     * @defaultValue true
     */
    directionalMarksInRightToLeftText?: boolean;

    /**
     * Keep bidi embedding, override, and isolate controls.
     * @defaultValue false
     */
    bidiControls?: boolean;
}

/** Options for {@link guardText}. */
export interface GuardTextOptions {
    /**
     * `strip` removes hidden characters, `detect` reports them and leaves the
     * text, and `escape` replaces each one with a `<U+XXXX>` marker.
     * @defaultValue "strip"
     */
    mode?: GuardTextMode;

    /**
     * Exceptions to the default removal policy.
     * @defaultValue the `KeepPolicy` defaults
     */
    keep?: KeepPolicy;

    /**
     * Unicode normalization form applied after `strip` or `escape`.
     * Ignored when `mode` is `"detect"`.
     * @defaultValue false
     */
    normalize?: GuardTextNormalization;
}

/** One hidden character found in the input. */
export interface RemovedHiddenCharacter {
    /** The hidden character's code point. */
    codePoint: number;

    /** UTF-16 index of that character in the input, not in the output. */
    index: number;

    /** Why the character was hidden. */
    reason: HiddenCharacterReason;
}

/** The text after the requested mode, plus every hidden character found. */
export interface GuardTextResult {
    /** Stripped, escaped, or unchanged input. Normalization runs on strip and escape. */
    text: string;

    /** Hidden characters in input order. Empty when none were found. */
    removed: RemovedHiddenCharacter[];
}
