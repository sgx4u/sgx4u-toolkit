import { englishWords } from "../english-words.data.js";
import { parseCardinal } from "../../spell-number.util.js";

/**
 * Parses cardinal or ordinal words from this locale. Text that is not a number in words returns `undefined`.
 */
export function fromWords(parameters: { value: string }): number | undefined {
    return parseCardinal({ value: parameters.value, language: englishWords });
}
