import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";
import type {
    FormatPlaceholderType,
    RedactionFindingType,
    RedactionStyleType,
} from "../types/redaction-finding.type.js";
import type { RedactionVaultType } from "../types/redaction-vault.type.js";

/** Arguments of `redact`. */
export interface RedactArgumentsType {
    /** Text to scan. It is not changed. */
    text: string;
    /**
     * Built-in detector names and custom detectors, in tie-break order.
     *
     * @defaultValue ["secrets", "email", "creditCard", "aadhaar", "PAN", "UPIID", "phone", "ipAddress"]
     */
    detectors?: readonly (RedactionDetectorNameType | RedactionDetectorType)[];
    /**
     * `"placeholder"` is reversible with `restore`. `"mask"` is not and
     * records nothing in the vault.
     *
     * @defaultValue "placeholder"
     */
    style?: RedactionStyleType;
    /**
     * Vault from an earlier call. Its placeholders are reused for the same
     * values and its numbering continues. It is copied, not changed.
     *
     * @defaultValue A new, empty vault.
     */
    vault?: RedactionVaultType;
    /**
     * Builds a placeholder from the entity type and its index, counting
     * from 1. It must return a different string for each index.
     *
     * @defaultValue `<ENTITY_TYPE_N>`, for example `<EMAIL_ADDRESS_1>`
     */
    formatPlaceholder?: FormatPlaceholderType;
}

/** Result of `redact`. */
export interface RedactResultType {
    /** The text with every finding replaced. */
    text: string;
    /** A new vault: the one passed in plus the placeholders this call added. */
    vault: RedactionVaultType;
    /** Every replaced value, in text order. */
    findings: RedactionFindingType[];
}
