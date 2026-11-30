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
import { describeReceived } from "./describe-received.util.js";

/** Sizes and counters after presets and explicit fields are applied. */
export interface ResolvedChunkOptionsType {
    maxTokens: number;
    overlapTokens: number;
    countTokens: CountTokensType;
    locale: string;
    preset: ChunkPresetType;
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
): CountTokensType {
    return (text: string): number => {
        const tokenCount = countTokens(text);
        if (
            typeof tokenCount !== "number" ||
            !Number.isFinite(tokenCount) ||
            tokenCount < 0
        ) {
            throw new RangeError(
                `countTokens must return a non-negative finite number. Received ${describeReceived(tokenCount)}.`,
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
                `preset must be "default" or "openai". Received ${describeReceived(layer.preset)}.`,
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
                `countTokens must be a function. Received ${describeReceived(layer.countTokens)}.`,
            );
        }
        countTokens = layer.countTokens;
    }
    if (layer.locale !== undefined) {
        if (typeof layer.locale !== "string") {
            throw new TypeError(
                `locale must be a string. Received ${describeReceived(layer.locale)}.`,
            );
        }
        locale = layer.locale;
    }

    return { maxTokens, overlapTokens, countTokens, locale, preset };
}

/** The built-in 800 / 120 pair, the estimate, and locale `"en"`. */
export function defaultChunkOptions(): ResolvedChunkOptionsType {
    return {
        maxTokens: defaultMaxTokens,
        overlapTokens: defaultOverlapTokens,
        countTokens: estimateTokenCount,
        locale: defaultLocale,
        preset: "default",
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
): ResolvedChunkOptionsType {
    if (!isPositiveInteger(options.maxTokens)) {
        throw new RangeError(
            `maxTokens must be a positive integer. Received ${describeReceived(options.maxTokens)}.`,
        );
    }
    if (!Number.isInteger(options.overlapTokens) || options.overlapTokens < 0) {
        throw new RangeError(
            `overlapTokens must be an integer greater than or equal to 0. Received ${describeReceived(options.overlapTokens)}.`,
        );
    }
    if (options.overlapTokens >= options.maxTokens) {
        throw new RangeError(
            `overlapTokens must be less than maxTokens. Received overlapTokens ${options.overlapTokens}, maxTokens ${options.maxTokens}.`,
        );
    }
    assertLocale(options.locale);

    return {
        ...options,
        countTokens: guardCountTokens(options.countTokens),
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
): ResolvedChunkOptionsType {
    let resolved = defaultChunkOptions();
    if (bound !== undefined) {
        resolved = applyChunkOptionLayer(resolved, bound);
    }
    resolved = applyChunkOptionLayer(resolved, call);
    return finalizeChunkOptions(resolved);
}

/**
 * Reads `value` as a plain options object.
 *
 * @throws {TypeError} When `value` is not a non-null, non-array object.
 */
export function assertOptionsRecord(
    value: unknown,
    parameterName: string,
): void {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new TypeError(
            `${parameterName} must be an object. Received ${describeReceived(value)}.`,
        );
    }
}

function isPositiveInteger(value: number): boolean {
    return Number.isInteger(value) && value > 0;
}

function assertLocale(locale: string): void {
    try {
        new Intl.Segmenter(locale, { granularity: "grapheme" });
    } catch (error) {
        throw new RangeError(
            `locale must be a valid locale tag. Received ${describeReceived(locale)}.`,
            { cause: error },
        );
    }
}
