import type { FromWordsArgumentsType } from "./from-words.type.js";
import { englishWords } from "../english-words.data.js";
import { parseCardinal } from "../../spell-number.util.js";

/**
 * Parses cardinal or ordinal words from this locale. Text that is not a number in words returns `undefined`.
 */
export function fromWords(
    fromWordsArguments: FromWordsArgumentsType,
): number | undefined {
    return parseCardinal({
        value: fromWordsArguments.value,
        language: englishWords,
    });
}
