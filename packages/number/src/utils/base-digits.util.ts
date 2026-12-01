import { formatExpectedError } from "@sgx4u/internal";
const digitAlphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
const markerBases: Readonly<Record<string, number>> = { b: 2, o: 8, x: 16 };

/**
 * Integer digits of `value` in `base`. A bigint keeps every digit.
 * A number outside the safe-integer range returns `undefined`.
 */
export function digitsFromInteger({
    value,
    base,
    prefix,
    minimumDigits,
    functionName,
}: {
    value: number | bigint;
    base: number;
    prefix: boolean;
    minimumDigits: number;
    functionName: string;
}): string | undefined {
    assertBase({ base, functionName });
    if (!Number.isInteger(minimumDigits) || minimumDigits < 1) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "minimumDigits",
                "an integer of at least 1",
                minimumDigits,
            ),
        );
    }

    let integer: bigint;
    let negative: boolean;
    if (typeof value === "bigint") {
        negative = value < 0n;
        integer = negative ? -value : value;
    } else if (Number.isSafeInteger(value)) {
        negative = Object.is(value, -0) ? false : value < 0;
        integer = BigInt(Math.abs(value));
    } else {
        return undefined;
    }

    let digits = integer === 0n ? "0" : "";
    const baseInteger = BigInt(base);
    let remaining = integer;
    while (remaining > 0n) {
        const index = Number(remaining % baseInteger);
        digits = digitAlphabet.charAt(index) + digits;
        remaining /= baseInteger;
    }

    if (digits.length < minimumDigits) {
        digits = digits.padStart(minimumDigits, "0");
    }

    const marker = prefix ? basePrefix(base) : "";
    return `${negative ? "-" : ""}${marker}${digits}`;
}

/**
 * Parses digits in `base`. A safe integer is returned as a number, otherwise
 * as a bigint. Invalid digits return `undefined`.
 */
export function integerFromDigits({
    value,
    base,
    functionName,
}: {
    value: string;
    base: number;
    functionName: string;
}): number | bigint | undefined {
    assertBase({ base, functionName });
    const trimmed = value.trim();
    const match = /^([+-])?(?:0([box]))?([0-9a-z]+)$/i.exec(trimmed);
    if (match === null) return undefined;

    const [, signText, markerText, digits = ""] = match;
    const sign = signText === "-" ? -1n : 1n;
    const marker = markerText?.toLowerCase();
    if (marker !== undefined && markerBases[marker] !== base) return undefined;

    let integer = 0n;
    const baseInteger = BigInt(base);
    for (const character of digits) {
        const index = digitAlphabet.indexOf(character.toLowerCase());
        if (index < 0 || index >= base) return undefined;

        integer = integer * baseInteger + BigInt(index);
    }
    integer *= sign;
    if (
        integer >= BigInt(Number.MIN_SAFE_INTEGER) &&
        integer <= BigInt(Number.MAX_SAFE_INTEGER)
    ) {
        return Number(integer);
    }

    return integer;
}

function assertBase({
    base,
    functionName,
}: {
    base: number;
    functionName: string;
}): void {
    if (!Number.isInteger(base) || base < 2 || base > 36) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "base",
                "an integer from 2 to 36",
                base,
            ),
        );
    }
}

function basePrefix(base: number): string {
    if (base === 2) return "0b";
    if (base === 8) return "0o";
    if (base === 16) return "0x";

    return "";
}
