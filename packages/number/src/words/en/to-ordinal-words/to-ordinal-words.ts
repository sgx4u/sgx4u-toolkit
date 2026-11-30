import type { ToOrdinalWordsArgumentsType } from "./to-ordinal-words.type.js";
import { englishWords } from "../english-words.data.js";
import { spellCardinal } from "../../spell-number.util.js";

/**
 * Spells an integer as an ordinal. This is `toWords` with `kind: "ordinal"`.
 */
export function toOrdinalWords(
    toOrdinalWordsArguments: ToOrdinalWordsArgumentsType,
): string | undefined {
    return spellCardinal({
        value: toOrdinalWordsArguments.value,
        language: englishWords,
        ordinal: true,
    });
}
