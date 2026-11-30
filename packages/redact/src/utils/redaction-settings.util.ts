import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";
import type {
    FormatPlaceholderType,
    RedactionStyleType,
} from "../types/redaction-finding.type.js";
import { builtInDetectorsByName } from "./built-in-detectors.util.js";
import { describeReceived } from "./describe-received.util.js";

/** Options after defaults and checks. */
export interface RedactionSettingsType {
    /** Public function the settings belong to, for error messages. */
    functionName: string;
    /** Deduplicated, in tie-break order. */
    detectors: readonly RedactionDetectorType[];
    style: RedactionStyleType;
    formatPlaceholder: FormatPlaceholderType;
}

/** The options every redacting function shares. */
export interface RedactionOptionsType {
    detectors?: readonly (RedactionDetectorNameType | RedactionDetectorType)[];
    style?: RedactionStyleType;
    formatPlaceholder?: FormatPlaceholderType;
}

const defaultDetectorNames: readonly RedactionDetectorNameType[] = [
    "secrets",
    "email",
    "creditCard",
    "aadhaar",
    "PAN",
    "UPIID",
    "phone",
    "ipAddress",
];

/** Applies defaults and throws for a programming mistake in the options. */
export function readRedactionSettings(
    options: unknown,
    functionName: string,
): RedactionSettingsType {
    if (typeof options !== "object" || options === null) {
        throw new TypeError(
            `${functionName} requires an object. Received ${describeReceived(options)}.`,
        );
    }
    const { detectors, style, formatPlaceholder } =
        options as RedactionOptionsType;
    return {
        functionName,
        detectors: readDetectors(
            detectors ?? defaultDetectorNames,
            functionName,
        ),
        style: readStyle(style, functionName),
        formatPlaceholder: readFormatPlaceholder(
            formatPlaceholder,
            functionName,
        ),
    };
}

/** The default `<ENTITY_TYPE_N>` placeholder. */
export function formatDefaultPlaceholder(
    entityType: string,
    index: number,
): string {
    return `<${entityType}_${String(index)}>`;
}

function readDetectors(
    value: unknown,
    functionName: string,
): readonly RedactionDetectorType[] {
    if (!Array.isArray(value)) {
        throw new TypeError(
            `${functionName} detectors must be an array. Received ${describeReceived(value)}.`,
        );
    }

    const detectors = new Set<RedactionDetectorType>();
    for (const item of value as unknown[]) {
        for (const detector of readDetector(item, functionName)) {
            detectors.add(detector);
        }
    }
    return [...detectors];
}

function readDetector(
    value: unknown,
    functionName: string,
): readonly RedactionDetectorType[] {
    if (typeof value === "string") {
        if (!Object.hasOwn(builtInDetectorsByName, value)) {
            throw new RangeError(
                `${functionName} detectors has an unknown name. Received ${describeReceived(value)}.`,
            );
        }
        return builtInDetectorsByName[value as RedactionDetectorNameType];
    }

    if (!isDetector(value)) {
        throw new TypeError(
            `${functionName} detectors items must be a detector name or { entityType, find }. Received ${describeReceived(value)}.`,
        );
    }
    return [value];
}

function isDetector(value: unknown): value is RedactionDetectorType {
    if (typeof value !== "object" || value === null) return false;

    const candidate = value as Partial<RedactionDetectorType>;
    return (
        typeof candidate.entityType === "string" &&
        candidate.entityType.length > 0 &&
        typeof candidate.find === "function" &&
        (candidate.mask === undefined ||
            typeof candidate.mask === "function") &&
        (candidate.maximumLength === undefined ||
            (Number.isSafeInteger(candidate.maximumLength) &&
                candidate.maximumLength >= 0))
    );
}

function readStyle(value: unknown, functionName: string): RedactionStyleType {
    if (value === undefined) return "placeholder";
    if (value === "placeholder" || value === "mask") return value;
    throw new RangeError(
        `${functionName} style must be "placeholder" or "mask". Received ${describeReceived(value)}.`,
    );
}

function readFormatPlaceholder(
    value: unknown,
    functionName: string,
): FormatPlaceholderType {
    if (value === undefined) return formatDefaultPlaceholder;
    if (typeof value === "function") return value as FormatPlaceholderType;
    throw new TypeError(
        `${functionName} formatPlaceholder must be a function. Received ${describeReceived(value)}.`,
    );
}
