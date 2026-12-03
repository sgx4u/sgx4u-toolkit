import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";
import type {
    FormatPlaceholderType,
    RedactionStyleType,
} from "../types/redaction-finding.type.js";
import { builtInDetectorsByName } from "./built-in-detectors.util.js";
import { formatExpectedError } from "@sgx4u/internal";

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
            formatExpectedError(
                functionName,
                "argumentsObject",
                "an object",
                options,
            ),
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

function readDetectors(
    value: unknown,
    functionName: string,
): readonly RedactionDetectorType[] {
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(functionName, "detectors", "an array", value),
        );
    }

    const detectors = new Set<RedactionDetectorType>();
    const items = value as unknown[];
    for (let index = 0; index < items.length; index += 1) {
        for (const detector of readDetector(
            items[index],
            functionName,
            index,
        )) {
            detectors.add(detector);
        }
    }
    return [...detectors];
}

function readStyle(value: unknown, functionName: string): RedactionStyleType {
    if (value === undefined) return "placeholder";
    if (value === "placeholder" || value === "mask") return value;
    throw new RangeError(
        formatExpectedError(
            functionName,
            "style",
            '"placeholder" or "mask"',
            value,
        ),
    );
}

function readFormatPlaceholder(
    value: unknown,
    functionName: string,
): FormatPlaceholderType {
    if (value === undefined) return formatDefaultPlaceholder;
    if (typeof value === "function") return value as FormatPlaceholderType;
    throw new TypeError(
        formatExpectedError(
            functionName,
            "formatPlaceholder",
            "a function",
            value,
        ),
    );
}

/** The default `<ENTITY_TYPE_N>` placeholder. */
export function formatDefaultPlaceholder(
    entityType: string,
    index: number,
): string {
    return `<${entityType}_${String(index)}>`;
}

function readDetector(
    value: unknown,
    functionName: string,
    index: number,
): readonly RedactionDetectorType[] {
    if (typeof value === "string") {
        if (!Object.hasOwn(builtInDetectorsByName, value)) {
            throw new RangeError(
                formatExpectedError(
                    functionName,
                    `detectors[${index}]`,
                    "a known detector name",
                    value,
                ),
            );
        }
        return builtInDetectorsByName[value as RedactionDetectorNameType];
    }

    if (!isDetector(value)) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                `detectors[${index}]`,
                "a detector name or { entityType, find }",
                value,
            ),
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
