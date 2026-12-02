import {
    defaultLocale,
    defaultMaxTokens,
    defaultOverlapTokens,
    openAIMaxTokens,
    openAIOverlapTokens,
} from "../constants/chunk-defaults.constants.js";
import { estimateTokenCount } from "../estimate-token-count/estimate-token-count.js";
import type {
    ChunkArgumentsType,
    ChunkPresetType,
    CountTokensType,
} from "../chunk-text/chunk-text.type.js";
import { describeReceived, formatExpectedError } from "@sgx4u/internal";

/** Sizes and counters after presets and explicit fields are applied. */
export interface ResolvedChunkOptionsType {
    maxTokens: number;
    overlapTokens: number;
    countTokens: CountTokensType;
    locale: string;
    preset: ChunkPresetType;
    /** Public function name written into thrown errors. */
    functionName: string;
    /** Option path prefix, such as `options` or `config`. */
    optionPrefix: string;
}

/** Fields a factory or a call may set. `text` is ignored here. */
export interface ChunkOptionLayerType {
    maxTokens?: number;
    overlapTokens?: number;
    countTokens?: CountTokensType;
    locale?: string;
    preset?: ChunkPresetType;
}

/**
 * Wraps `countTokens` so a bad return fails at the call that produced it.
 */
export function guardCountTokens(
    countTokens: CountTokensType,
    functionName: string,
    countTokensPath: string,
): CountTokensType {
    return (text: string): number => {
        const tokenCount = countTokens(text);
        if (
            typeof tokenCount !== "number" ||
            !Number.isFinite(tokenCount) ||
            tokenCount < 0
        ) {
            throw new RangeError(
                `${functionName}: expected "${countTokensPath}" to return a non-negative finite number, but received ${describeReceived(tokenCount)}.`,
            );
        }
        return tokenCount;
    };
}

/**
 * Applies one options object onto `current`.
 *
 * A preset resets both sizes, then `maxTokens` and `overlapTokens` on that
 * same object replace the preset. The result is not validated.
 */
export function applyChunkOptionLayer(
    current: ResolvedChunkOptionsType,
    layer: ChunkOptionLayerType,
    functionName: string,
    optionPrefix: string,
): ResolvedChunkOptionsType {
    let maxTokens = current.maxTokens;
    let overlapTokens = current.overlapTokens;
    let countTokens = current.countTokens;
    let locale = current.locale;
    let preset = current.preset;

    if (layer.preset !== undefined) {
        if (layer.preset === "openai") {
            maxTokens = openAIMaxTokens;
            overlapTokens = openAIOverlapTokens;
            preset = "openai";
        } else if (layer.preset === "default") {
            maxTokens = defaultMaxTokens;
            overlapTokens = defaultOverlapTokens;
            preset = "default";
        } else {
            throw new TypeError(
                formatExpectedError(
                    functionName,
                    `${optionPrefix}.preset`,
                    '"default" or "openai"',
                    layer.preset,
                ),
            );
        }
    }

    if (layer.maxTokens !== undefined) {
        maxTokens = layer.maxTokens;
    }
    if (layer.overlapTokens !== undefined) {
        overlapTokens = layer.overlapTokens;
    }
    if (layer.countTokens !== undefined) {
        if (typeof layer.countTokens !== "function") {
            throw new TypeError(
                formatExpectedError(
                    functionName,
                    `${optionPrefix}.countTokens`,
                    "a function",
                    layer.countTokens,
                ),
            );
        }
        countTokens = layer.countTokens;
    }
    if (layer.locale !== undefined) {
        if (typeof layer.locale !== "string") {
            throw new TypeError(
                formatExpectedError(
                    functionName,
                    `${optionPrefix}.locale`,
                    "a string",
                    layer.locale,
                ),
            );
        }
        locale = layer.locale;
    }

    return {
        maxTokens,
        overlapTokens,
        countTokens,
        locale,
        preset,
        functionName: current.functionName,
        optionPrefix: current.optionPrefix,
    };
}

/** The built-in 800 / 120 pair, the estimate, and locale `"en"`. */
export function defaultChunkOptions(): ResolvedChunkOptionsType {
    return {
        maxTokens: defaultMaxTokens,
        overlapTokens: defaultOverlapTokens,
        countTokens: estimateTokenCount,
        locale: defaultLocale,
        preset: "default",
        functionName: "",
        optionPrefix: "",
    };
}

/**
 * Checks sizes and wraps `countTokens`.
 *
 * @throws {RangeError} When `maxTokens` is not a positive integer, or `overlapTokens` is not an integer greater than or equal to 0 and less than `maxTokens`.
 * @throws {TypeError} When `countTokens` is not a function, or `locale` is not a string.
 * @throws {RangeError} When `locale` is not a tag `Intl.Segmenter` accepts.
 */
export function finalizeChunkOptions(
    options: ResolvedChunkOptionsType,
    functionName: string,
    optionPrefix: string,
): ResolvedChunkOptionsType {
    if (!isPositiveInteger(options.maxTokens)) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                `${optionPrefix}.maxTokens`,
                "a positive integer",
                options.maxTokens,
            ),
        );
    }
    if (!Number.isInteger(options.overlapTokens) || options.overlapTokens < 0) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                `${optionPrefix}.overlapTokens`,
                "an integer greater than or equal to 0",
                options.overlapTokens,
            ),
        );
    }
    if (options.overlapTokens >= options.maxTokens) {
        throw new RangeError(
            `${functionName}: expected "${optionPrefix}.overlapTokens" to be less than "${optionPrefix}.maxTokens" (${options.maxTokens}), but received ${options.overlapTokens}.`,
        );
    }
    assertLocale(options.locale, functionName, `${optionPrefix}.locale`);

    return {
        ...options,
        functionName,
        optionPrefix,
        countTokens: guardCountTokens(
            options.countTokens,
            functionName,
            `${optionPrefix}.countTokens`,
        ),
    };
}

/**
 * Resolves a call, optionally starting from factory defaults.
 *
 * `bound` is applied first. Fields on `call` then replace it, and a `preset`
 * on `call` resets both sizes before the call's explicit sizes apply.
 */
export function resolveChunkOptions(
    bound: ChunkOptionLayerType | undefined,
    call: ChunkArgumentsType | ChunkOptionLayerType,
    functionName: string,
    optionPrefix: string,
): ResolvedChunkOptionsType {
    let resolved = defaultChunkOptions();
    if (bound !== undefined) {
        resolved = applyChunkOptionLayer(
            resolved,
            bound,
            functionName,
            optionPrefix,
        );
    }
    resolved = applyChunkOptionLayer(
        resolved,
        call,
        functionName,
        optionPrefix,
    );
    return finalizeChunkOptions(resolved, functionName, optionPrefix);
}

/**
 * Reads `value` as a plain options object.
 *
 * @throws {TypeError} When `value` is not a non-null, non-array object.
 */
export function assertOptionsRecord(
    value: unknown,
    parameterName: string,
    functionName: string,
): void {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterName,
                "an object",
                value,
            ),
        );
    }
}

function isPositiveInteger(value: number): boolean {
    return Number.isInteger(value) && value > 0;
}

export function assertLocale(
    locale: string,
    functionName: string,
    localePath: string,
): void {
    try {
        new Intl.Segmenter(locale, { granularity: "grapheme" });
    } catch (error) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                localePath,
                "a valid locale tag",
                locale,
            ),
            { cause: error },
        );
    }
}
