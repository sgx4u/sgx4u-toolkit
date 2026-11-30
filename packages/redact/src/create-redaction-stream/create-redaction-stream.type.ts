import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";
import type {
    FormatPlaceholderType,
    RedactionStyleType,
} from "../types/redaction-finding.type.js";
import type { RedactionVaultType } from "../types/redaction-vault.type.js";

/** Arguments of `createRedactionStream`. */
export interface CreateRedactionStreamArgumentsType {
    /**
     * Built-in detector names and custom detectors, in tie-break order.
     *
     * @defaultValue Every built-in detector.
     */
    detectors?: readonly (RedactionDetectorNameType | RedactionDetectorType)[];
    /**
     * Replacement style.
     *
     * @defaultValue "placeholder"
     */
    style?: RedactionStyleType;
    /**
     * Vault from an earlier call. It is copied; the stream fills the copy.
     *
     * @defaultValue A new, empty vault.
     */
    vault?: RedactionVaultType;
    /**
     * Placeholder format.
     *
     * @defaultValue `<ENTITY_TYPE_N>`
     */
    formatPlaceholder?: FormatPlaceholderType;
    /**
     * Characters held back at the end of the text received so far, so a
     * value split across chunks is still found.
     *
     * @defaultValue The longest `maximumLength` of the detectors plus 8, which is 329 for the built-in detectors. A custom detector without `maximumLength` counts as 256. Text that could still become a JWT, and an open PEM private key block, are held back until they can no longer change, up to 16 400 characters.
     */
    holdBack?: number;
    /**
     * Most characters the stream holds back before it writes them out
     * anyway. When the cap is reached, the held text is settled as if the
     * input paused there: every match found so far is redacted, a match
     * crossing the cut is written whole and redacted, and text after the
     * cut is scanned as new input. Output for that stretch can then differ
     * from `redact`, but no value a detector has found is written out
     * unredacted.
     *
     * @defaultValue 32 768, twice the longest built-in match, so only a chain of overlapping matches or a custom detector reaches it.
     */
    maximumHeldLength?: number;
}

/** What `createRedactionStream` returns. */
export interface RedactionStreamType {
    /** Redacts the text written to it. Each chunk must be a string. */
    stream: TransformStream<string, string>;
    /** The stream's vault. It gains placeholders as text flows through. */
    vault: RedactionVaultType;
}
