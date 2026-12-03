import { readInteger, readOptionalString } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { MaskStringOptionsType } from "./mask-string.type.js";

/** Settings after defaults and checks have been applied. */
type MaskStringSettingsType = {
    /** The first grapheme of the caller's mask text. */
    mask: string;
    /** Visible units at the start. */
    unmaskedStartLength: number;
    /** Visible units at the end. */
    unmaskedEndLength: number;
    /** Unit used to split `value`. */
    unit: StringUnitType;
};

/**
 * Replaces the middle of `value` with a mask character.
 *
 * Each masked unit becomes one grapheme: the first grapheme of
 * `maskCharacter`. When the visible lengths overlap, or their sum is at
 * least the number of units, the whole string is returned. The input is
 * not changed.
 *
 * @param value - Text to mask.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When a length is negative or not an integer, `maskCharacter` is empty, or `unit` is unknown.
 */
export function maskString(value: string): string;
/**
 * @returns The masked text, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When a length is negative or not an integer, `maskCharacter` is empty, or `unit` is unknown.
 */
export function maskString(options: MaskStringOptionsType): string | undefined;
/** @returns The masked text, or `undefined` when the text is not a string. */
export function maskString(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readMaskStringOptions,
    });
    if (resolved === undefined) return undefined;

    return maskUnits({ value: resolved.value, settings: resolved.options });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns Checked mask settings.
 */
function readMaskStringOptions(
    record: Record<string, unknown>,
): MaskStringSettingsType {
    return {
        mask: readMaskGrapheme(record.maskCharacter),
        unmaskedStartLength: readInteger({
            name: "unmaskedStartLength",
            value: record.unmaskedStartLength,
            minimum: 0,
            maximum: undefined,
            fallback: 0,
            functionName: "maskString",
        }),
        unmaskedEndLength: readInteger({
            name: "unmaskedEndLength",
            value: record.unmaskedEndLength,
            minimum: 0,
            maximum: undefined,
            fallback: 0,
            functionName: "maskString",
        }),
        unit: readUnit({ value: record.unit, functionName: "maskString" }),
    };
}

/** @returns The masked text, or `value` when the visible lengths cover it. */
function maskUnits({
    value,
    settings,
}: {
    value: string;
    settings: MaskStringSettingsType;
}): string {
    const units = splitIntoUnits({ value, unit: settings.unit });
    const length = units.length;
    if (settings.unmaskedStartLength + settings.unmaskedEndLength >= length) {
        return value;
    }

    let masked = "";
    for (let index = 0; index < length; index += 1) {
        const visible =
            index < settings.unmaskedStartLength ||
            index >= length - settings.unmaskedEndLength;
        masked += visible ? (units[index] as string) : settings.mask;
    }

    return masked;
}

/** @returns The first grapheme of the mask. */
function readMaskGrapheme(value: unknown): string {
    const maskCharacter =
        readOptionalString({
            name: "maskCharacter",
            value,
            functionName: "maskString",
        }) ?? "*";
    if (maskCharacter.length === 0) {
        throw new RangeError(
            formatExpectedError(
                "maskString",
                "maskCharacter",
                "a non-empty string",
                maskCharacter,
            ),
        );
    }

    return splitIntoUnits({
        value: maskCharacter,
        unit: "grapheme",
    })[0] as string;
}
