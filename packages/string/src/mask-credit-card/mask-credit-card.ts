import { readInteger, readOptionalString } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { MaskCreditCardOptionsType } from "./mask-credit-card.type.js";

const digitExpression = /^\p{Nd}$/u;

/** Settings after defaults and checks have been applied. */
type MaskCreditCardSettingsType = {
    /** The first grapheme of the mask text. */
    mask: string;
    /** Digits left visible at the end. */
    unmaskedEndLength: number;
};

/**
 * Masks the digits of a card number and keeps separators in place.
 *
 * Spaces and hyphens stay. Any other non-digit stays as it is. The last
 * `unmaskedEndLength` digits stay visible. A value with no digits returns
 * `undefined`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `unmaskedEndLength` is negative or not an integer, or `maskCharacter` is empty.
 * @example
 * maskCreditCard("4111 1111 1111 1111"); // "**** **** **** 1111"
 */
export function maskCreditCard(value: string): string | undefined;
/**
 * @returns The masked number, or `undefined` when `value` is not a string or has no digits.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `unmaskedEndLength` is negative or not an integer, or `maskCharacter` is empty.
 */
export function maskCreditCard(
    options: MaskCreditCardOptionsType,
): string | undefined;
/** @returns The masked number, or `undefined` when the text has no digits. */
export function maskCreditCard(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readMaskCreditCardOptions,
    });
    if (resolved === undefined) return undefined;

    return maskDigits({ value: resolved.value, settings: resolved.options });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns Checked mask settings.
 */
function readMaskCreditCardOptions(
    record: Record<string, unknown>,
): MaskCreditCardSettingsType {
    return {
        mask: readMaskGrapheme(record.maskCharacter),
        unmaskedEndLength: readInteger({
            name: "unmaskedEndLength",
            value: record.unmaskedEndLength,
            minimum: 0,
            maximum: undefined,
            fallback: 4,
            functionName: "maskCreditCard",
        }),
    };
}

/** @returns The first grapheme of the mask. */
function readMaskGrapheme(value: unknown): string {
    const maskCharacter =
        readOptionalString({
            name: "maskCharacter",
            value,
            functionName: "maskCreditCard",
        }) ?? "*";
    if (maskCharacter.length === 0) {
        throw new RangeError(
            formatExpectedError(
                "maskCreditCard",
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

/** @returns The masked text, or `undefined` when there are no digits. */
function maskDigits({
    value,
    settings,
}: {
    value: string;
    settings: MaskCreditCardSettingsType;
}): string | undefined {
    const graphemes = splitIntoUnits({ value, unit: "grapheme" });
    const digitIndexes: number[] = [];
    for (let index = 0; index < graphemes.length; index += 1) {
        if (digitExpression.test(graphemes[index] as string)) {
            digitIndexes.push(index);
        }
    }

    if (digitIndexes.length === 0) return undefined;

    const visibleDigits = new Set(
        digitIndexes.slice(
            Math.max(0, digitIndexes.length - settings.unmaskedEndLength),
        ),
    );
    let masked = "";
    for (let index = 0; index < graphemes.length; index += 1) {
        const grapheme = graphemes[index] as string;
        if (digitExpression.test(grapheme) && !visibleDigits.has(index)) {
            masked += settings.mask;
            continue;
        }
        masked += grapheme;
    }

    return masked;
}
