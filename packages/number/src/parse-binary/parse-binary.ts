import { integerFromDigits } from "../utils/base-digits.util.js";

/** Parses a binary integer, with an optional `0b` prefix. */
export function parseBinary(value: string): number | bigint | undefined {
    return integerFromDigits({ value, base: 2, functionName: "parseBinary" });
}
