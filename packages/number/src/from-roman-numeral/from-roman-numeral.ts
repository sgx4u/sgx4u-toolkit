import { integerFromRoman } from "../utils/roman-numeral.util.js";

/**
 * Parses a case-insensitive Roman numeral. Standard subtractive forms are accepted. Empty text and invalid sequences such as `IIX` return `undefined`. The extended parenthetical form is accepted for `4000` and above.
 */
export function fromRomanNumeral(value: string): number | undefined {
    return integerFromRoman(value);
}
