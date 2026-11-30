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
}

/** What `createRedactionStream` returns. */
export interface RedactionStreamType {
    /** Redacts the text written to it. Each chunk must be a string. */
    stream: TransformStream<string, string>;
    /** The stream's vault. It gains placeholders as text flows through. */
    vault: RedactionVaultType;
}
