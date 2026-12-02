import { formatExpectedError } from "@sgx4u/internal";
import type { CountTokensType, TruncationMarkerType } from "@sgx4u/chunk";

import type {
    ToMarkdownArgumentsType,
    ToMarkdownPresetType,
} from "./to-markdown.type.js";

/**
 * Validated conversion settings. A field is `undefined` when it was not
 * given, so a later call can tell "unset" from a value and fall back to
 * what a converter stored.
 */
export interface ConversionSettingsType {
    preset: ToMarkdownPresetType | undefined;
    baseURL: string | undefined;
    /** Lowercased element names. */
    dropElements: readonly string[] | undefined;
    maxTokens: number | undefined;
    countTokens: CountTokensType | undefined;
    /** `null` means no marker, which differs from `undefined`. */
    truncationMarker: TruncationMarkerType | null | undefined;
    minimumCodeLines: number | undefined;
}

export const emptySettings: ConversionSettingsType = {
    preset: undefined,
    baseURL: undefined,
    dropElements: undefined,
    maxTokens: undefined,
    countTokens: undefined,
    truncationMarker: undefined,
    minimumCodeLines: undefined,
};

/**
 * Reads and validates every option except `html`.
 *
 * `prefix` names the object in error paths: `options` for a call and
 * `config` for `createMarkdownConverter`.
 */
export function readSettings(
    source: Partial<ToMarkdownArgumentsType>,
    functionName: string,
    prefix: string,
): ConversionSettingsType {
    const fail = (
        ErrorType: new (message: string) => Error,
        name: string,
        expected: string,
        value: unknown,
    ): never => {
        throw new ErrorType(
            formatExpectedError(
                functionName,
                `${prefix}.${name}`,
                expected,
                value,
            ),
        );
    };

    return {
        preset: readPreset(source.preset, fail),
        baseURL: readBaseURL(source.baseURL, fail),
        dropElements: readDropElements(source.dropElements, fail),
        maxTokens: readPositiveInteger(source.maxTokens, "maxTokens", fail),
        countTokens: readFunction(source.countTokens, "countTokens", fail),
        truncationMarker: readTruncationMarker(source.truncationMarker, fail),
        minimumCodeLines: readPositiveInteger(
            source.minimumCodeLines,
            "minimumCodeLines",
            fail,
        ),
    };
}

/** A defined field of `call` wins over `stored`, and `null` counts as defined. */
export function mergeSettings(
    stored: ConversionSettingsType,
    call: ConversionSettingsType,
): ConversionSettingsType {
    return {
        preset: call.preset ?? stored.preset,
        baseURL: call.baseURL ?? stored.baseURL,
        dropElements: call.dropElements ?? stored.dropElements,
        maxTokens: call.maxTokens ?? stored.maxTokens,
        countTokens: call.countTokens ?? stored.countTokens,
        truncationMarker:
            call.truncationMarker === undefined
                ? stored.truncationMarker
                : call.truncationMarker,
        minimumCodeLines: call.minimumCodeLines ?? stored.minimumCodeLines,
    };
}

type FailType = (
    ErrorType: new (message: string) => Error,
    name: string,
    expected: string,
    value: unknown,
) => never;

function readPreset(
    preset: unknown,
    fail: FailType,
): ToMarkdownPresetType | undefined {
    if (preset === undefined || preset === "default" || preset === "llm") {
        return preset;
    }

    return fail(
        typeof preset === "string" ? RangeError : TypeError,
        "preset",
        'either "default" or "llm"',
        preset,
    );
}

function readBaseURL(baseURL: unknown, fail: FailType): string | undefined {
    if (baseURL === undefined) {
        return undefined;
    }
    if (typeof baseURL !== "string") {
        return fail(TypeError, "baseURL", "a string", baseURL);
    }
    try {
        new URL(baseURL);
    } catch {
        return fail(RangeError, "baseURL", "an absolute URL", baseURL);
    }

    return baseURL;
}

function readDropElements(
    dropElements: unknown,
    fail: FailType,
): string[] | undefined {
    if (dropElements === undefined) {
        return undefined;
    }
    if (!Array.isArray(dropElements)) {
        return fail(
            TypeError,
            "dropElements",
            "an array of element names",
            dropElements,
        );
    }

    return dropElements.map((name: unknown, index) => {
        if (typeof name !== "string") {
            return fail(TypeError, `dropElements[${index}]`, "a string", name);
        }
        // The parser lowercases ASCII letters only, so this matches it.
        return name.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
    });
}

function readPositiveInteger(
    value: unknown,
    name: string,
    fail: FailType,
): number | undefined {
    if (value === undefined) {
        return undefined;
    }
    if (typeof value === "number" && Number.isInteger(value) && value > 0) {
        return value;
    }

    return fail(RangeError, name, "a positive integer", value);
}

function readFunction(
    value: unknown,
    name: string,
    fail: FailType,
): CountTokensType | undefined {
    if (value === undefined) {
        return undefined;
    }
    if (typeof value !== "function") {
        return fail(TypeError, name, "a function", value);
    }

    return value as CountTokensType;
}

function readTruncationMarker(
    value: unknown,
    fail: FailType,
): TruncationMarkerType | null | undefined {
    if (value === undefined || value === null) {
        return value;
    }
    if (typeof value !== "function") {
        return fail(TypeError, "truncationMarker", "a function or null", value);
    }

    return value as TruncationMarkerType;
}
