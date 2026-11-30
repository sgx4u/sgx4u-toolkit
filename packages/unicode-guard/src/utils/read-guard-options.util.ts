import type {
    GuardTextMode,
    GuardTextNormalization,
    GuardTextOptions,
    KeepPolicy,
} from "../guard-text/guard-text.type.js";
import { describeReceived } from "./describe-received.util.js";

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
): asserts value is string {
    if (typeof value !== "string") {
        throw new TypeError(
            `${argumentName} must be a string. Received ${describeReceived(value)}.`,
        );
    }
}

export function assertOptionsObject(
    value: unknown,
    argumentName: string,
): void {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new TypeError(
            `${argumentName} must be an object. Received ${describeReceived(value)}.`,
        );
    }
}

/**
 * Reads `options` for {@link guardText}. Omitted fields use the defaults.
 * A wrong type is a programming mistake and throws.
 */
export function readGuardOptions(
    options: GuardTextOptions | undefined,
): ResolvedGuardOptions {
    if (options !== undefined) assertOptionsObject(options, "options");

    const mode = readMode(options?.mode);
    const normalize = readNormalization(options?.normalize);
    const keep = readKeepPolicy(options?.keep);

    return { mode, normalize, keep };
}

export function readKeepPolicy(
    keep: KeepPolicy | undefined,
): ResolvedKeepPolicy {
    if (keep !== undefined) assertOptionsObject(keep, "keep");

    return {
        emojiSequences: readBoolean(
            keep?.emojiSequences,
            "keep.emojiSequences",
            true,
        ),
        joinersInScripts: readBoolean(
            keep?.joinersInScripts,
            "keep.joinersInScripts",
            true,
        ),
        directionalMarksInRightToLeftText: readBoolean(
            keep?.directionalMarksInRightToLeftText,
            "keep.directionalMarksInRightToLeftText",
            true,
        ),
        bidiControls: readBoolean(
            keep?.bidiControls,
            "keep.bidiControls",
            false,
        ),
    };
}

function readMode(mode: GuardTextMode | undefined): GuardTextMode {
    if (mode === undefined) return "strip";
    if (guardTextModes.includes(mode)) return mode;
    throw new TypeError(
        `mode must be "strip", "detect", or "escape". Received ${describeReceived(mode)}.`,
    );
}

function readNormalization(
    normalize: GuardTextNormalization | undefined,
): GuardTextNormalization {
    if (normalize === undefined) return false;
    if (normalize === false || normalize === "NFC" || normalize === "NFKC") {
        return normalize;
    }
    throw new TypeError(
        `normalize must be "NFC", "NFKC", or false. Received ${describeReceived(normalize)}.`,
    );
}

function readBoolean(
    value: boolean | undefined,
    argumentName: string,
    defaultValue: boolean,
): boolean {
    if (value === undefined) return defaultValue;
    if (typeof value === "boolean") return value;
    throw new TypeError(
        `${argumentName} must be a boolean. Received ${describeReceived(value)}.`,
    );
}
