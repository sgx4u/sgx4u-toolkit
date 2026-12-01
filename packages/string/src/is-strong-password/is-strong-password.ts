import { readBoolean, readInteger } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsStrongPasswordOptionsType } from "./is-strong-password.type.js";

export type { IsStrongPasswordOptionsType } from "./is-strong-password.type.js";

/** Resolved password-policy options after defaults are applied. */
type PasswordCheckOptionsType = {
    /** Minimum code-point count. */
    minimumLength: number;
    /** Whether a lowercase letter is required. */
    requireLowercase: boolean;
    /** Whether an uppercase letter is required. */
    requireUppercase: boolean;
    /** Whether a decimal digit is required. */
    requireNumber: boolean;
    /** Whether a symbol is required. */
    requireSymbol: boolean;
};

/**
 * Reports whether `value` meets a password policy.
 *
 * The default policy is at least 8 code points, with one lowercase letter,
 * one uppercase letter, one number, and one symbol. A symbol is a
 * character that is not a letter, a number, or whitespace. Every
 * requirement can be turned off, and the minimum length can be changed.
 * Passing this check is not a promise that the password is hard to guess.
 * A non-string returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `minimumLength` is less than 1 or is not an integer.
 */
export function isStrongPassword(value: unknown): boolean;
export function isStrongPassword(options: IsStrongPasswordOptionsType): boolean;
export function isStrongPassword(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readPasswordOptions,
    });
    if (resolved === undefined) return false;

    return meetsPasswordPolicy({
        value: resolved.value,
        options: resolved.options,
    });
}

/**
 * Reads password-policy options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `minimumLength` is less than 1 or is not an integer.
 */
function readPasswordOptions(
    record: Record<string, unknown>,
): PasswordCheckOptionsType {
    return {
        minimumLength: readInteger({
            name: "minimumLength",
            value: record.minimumLength,
            minimum: 1,
            maximum: undefined,
            fallback: 8,
            functionName: "isStrongPassword",
        }),
        requireLowercase: readBoolean({
            name: "requireLowercase",
            value: record.requireLowercase,
            fallback: true,
            functionName: "isStrongPassword",
        }),
        requireUppercase: readBoolean({
            name: "requireUppercase",
            value: record.requireUppercase,
            fallback: true,
            functionName: "isStrongPassword",
        }),
        requireNumber: readBoolean({
            name: "requireNumber",
            value: record.requireNumber,
            fallback: true,
            functionName: "isStrongPassword",
        }),
        requireSymbol: readBoolean({
            name: "requireSymbol",
            value: record.requireSymbol,
            fallback: true,
            functionName: "isStrongPassword",
        }),
    };
}

/**
 * Whether `value` meets `options`.
 *
 * @param options - The policy with defaults applied.
 */
function meetsPasswordPolicy({
    value,
    options,
}: {
    value: string;
    options: PasswordCheckOptionsType;
}): boolean {
    if (Array.from(value).length < options.minimumLength) return false;
    if (options.requireLowercase && !/\p{Ll}/u.test(value)) return false;
    if (options.requireUppercase && !/\p{Lu}/u.test(value)) return false;
    if (options.requireNumber && !/\p{Nd}/u.test(value)) return false;
    if (options.requireSymbol && !/[^\p{L}\p{N}\p{Z}\s]/u.test(value)) {
        return false;
    }

    return true;
}
