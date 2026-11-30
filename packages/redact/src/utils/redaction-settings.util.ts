import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";
import type {
    FormatPlaceholderType,
    RedactionStyleType,
} from "../types/redaction-finding.type.js";
import { builtInDetectorsByName } from "./built-in-detectors.util.js";
import { describeValue } from "./describe-value.util.js";

/** Options after defaults and checks. */
export interface RedactionSettingsType {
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
    options: RedactionOptionsType,
): RedactionSettingsType {
    return {
        detectors: readDetectors(options.detectors ?? defaultDetectorNames),
        style: readStyle(options.style),
        formatPlaceholder: readFormatPlaceholder(options.formatPlaceholder),
    };
}

/** The default `<ENTITY_TYPE_N>` placeholder. */
export function formatDefaultPlaceholder(
    entityType: string,
    index: number,
): string {
    return `<${entityType}_${String(index)}>`;
}

function readDetectors(value: unknown): readonly RedactionDetectorType[] {
    if (!Array.isArray(value)) {
        throw new TypeError(
            `detectors must be an array. Received ${describeValue(value)}.`,
        );
    }

    const detectors = new Set<RedactionDetectorType>();
    for (const item of value as unknown[]) {
        for (const detector of readDetector(item)) detectors.add(detector);
    }
    return [...detectors];
}

function readDetector(value: unknown): readonly RedactionDetectorType[] {
    if (typeof value === "string") {
        if (!Object.hasOwn(builtInDetectorsByName, value)) {
            throw new RangeError(
                `detectors has an unknown name. Received ${describeValue(value)}.`,
            );
        }
        return builtInDetectorsByName[value as RedactionDetectorNameType];
    }

    if (!isDetector(value)) {
        throw new TypeError(
            `detectors items must be a detector name or { entityType, find }. Received ${describeValue(value)}.`,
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

function readStyle(value: unknown): RedactionStyleType {
    if (value === undefined) return "placeholder";
    if (value === "placeholder" || value === "mask") return value;
    throw new RangeError(
        `style must be "placeholder" or "mask". Received ${describeValue(value)}.`,
    );
}

function readFormatPlaceholder(value: unknown): FormatPlaceholderType {
    if (value === undefined) return formatDefaultPlaceholder;
    if (typeof value === "function") return value as FormatPlaceholderType;
    throw new TypeError(
        `formatPlaceholder must be a function. Received ${describeValue(value)}.`,
    );
}
