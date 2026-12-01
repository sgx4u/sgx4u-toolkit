import { integerFromDigits } from "../utils/base-digits.util.js";

/** Parses a hexadecimal integer, with an optional `0x` prefix. */
export function parseHexadecimal(value: string): number | bigint | undefined {
    return integerFromDigits({
        value,
        base: 16,
        functionName: "parseHexadecimal",
    });
}
