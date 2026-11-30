import type {
    GuardTextMode,
    GuardTextNormalization,
    GuardTextOptions,
    KeepPolicy,
} from "../guard-text/guard-text.type.js";
import { formatExpectedError } from "@sgx4u/internal";

export interface ResolvedKeepPolicy {
    emojiSequences: boolean;
    joinersInScripts: boolean;
    directionalMarksInRightToLeftText: boolean;
    bidiControls: boolean;
}

export interface ResolvedGuardOptions {
    mode: GuardTextMode;
    normalize: GuardTextNormalization;
    keep: ResolvedKeepPolicy;
}

const guardTextModes: readonly GuardTextMode[] = ["strip", "detect", "escape"];

export function assertString(
    value: unknown,
    argumentName: string,
    functionName: string,
): asserts value is string {
    if (typeof value !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, argumentName, "a string", value),
        );
    }
}

export function assertOptionsObject(
    value: unknown,
    argumentName: string,
    functionName: string,
): void {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(functionName, argumentName, "an object", value),
        );
    }
}

/**
 * Reads `options` for {@link guardText}. Omitted fields use the defaults.
 * A wrong type is a programming mistake and throws.
 */
export function readGuardOptions(
    options: GuardTextOptions | undefined,
    functionName: string,
): ResolvedGuardOptions {
    if (options !== undefined) {
        assertOptionsObject(options, "options", functionName);
    }

    const mode = readMode(options?.mode, functionName);
    const normalize = readNormalization(options?.normalize, functionName);
    const keep = readKeepPolicy(options?.keep, functionName);

    return { mode, normalize, keep };
}

export function readKeepPolicy(
    keep: KeepPolicy | undefined,
    functionName: string,
): ResolvedKeepPolicy {
    if (keep !== undefined) {
        assertOptionsObject(keep, "options.keep", functionName);
    }

    return {
        emojiSequences: readBoolean(
            keep?.emojiSequences,
            "options.keep.emojiSequences",
            true,
            functionName,
        ),
        joinersInScripts: readBoolean(
            keep?.joinersInScripts,
            "options.keep.joinersInScripts",
            true,
            functionName,
        ),
        directionalMarksInRightToLeftText: readBoolean(
            keep?.directionalMarksInRightToLeftText,
            "options.keep.directionalMarksInRightToLeftText",
            true,
            functionName,
        ),
        bidiControls: readBoolean(
            keep?.bidiControls,
            "options.keep.bidiControls",
            false,
            functionName,
        ),
    };
}

function readMode(
    mode: GuardTextMode | undefined,
    functionName: string,
): GuardTextMode {
    if (mode === undefined) return "strip";
    if (guardTextModes.includes(mode)) return mode;
    throw new TypeError(
        formatExpectedError(
            functionName,
            "options.mode",
            '"strip", "detect", or "escape"',
            mode,
        ),
    );
}

function readNormalization(
    normalize: GuardTextNormalization | undefined,
    functionName: string,
): GuardTextNormalization {
    if (normalize === undefined) return false;
    if (normalize === false || normalize === "NFC" || normalize === "NFKC") {
        return normalize;
    }
    throw new TypeError(
        formatExpectedError(
            functionName,
            "options.normalize",
            '"NFC", "NFKC", or false',
            normalize,
        ),
    );
}

function readBoolean(
    value: boolean | undefined,
    argumentName: string,
    defaultValue: boolean,
    functionName: string,
): boolean {
    if (value === undefined) return defaultValue;
    if (typeof value === "boolean") return value;
    throw new TypeError(
        formatExpectedError(functionName, argumentName, "a boolean", value),
    );
}
