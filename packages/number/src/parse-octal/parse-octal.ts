import { integerFromDigits } from "../utils/base-digits.util.js";

/** Parses an octal integer, with an optional `0o` prefix. */
export function parseOctal(value: string): number | bigint | undefined {
    return integerFromDigits({ value, base: 8, functionName: "parseOctal" });
}
