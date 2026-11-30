import type {
    RedactArgumentsType,
    RedactResultType,
} from "../redact/redact.type.js";
import type { RestoreArgumentsType } from "../restore/restore.type.js";
import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";
import type {
    FormatPlaceholderType,
    RedactionStyleType,
} from "../types/redaction-finding.type.js";

/** Defaults stored by `createRedactor`. A field passed to a later call wins. */
export interface CreateRedactorArgumentsType {
    /**
     * Default detectors, in tie-break order.
     *
     * @defaultValue Every built-in detector.
     */
    detectors?: readonly (RedactionDetectorNameType | RedactionDetectorType)[];
    /**
     * Default replacement style.
     *
     * @defaultValue "placeholder"
     */
    style?: RedactionStyleType;
    /**
     * Default placeholder format.
     *
     * @defaultValue `<ENTITY_TYPE_N>`
     */
    formatPlaceholder?: FormatPlaceholderType;
}

/** `redact` and `restore` with a redactor's defaults applied. */
export interface RedactorType {
    /** `redact` with the stored defaults. A new vault is used unless one is passed. */
    redact: (argumentsObject: RedactArgumentsType) => RedactResultType;
    /** `restore`, unchanged. */
    restore: (argumentsObject: RestoreArgumentsType) => string;
}
