import { englishWords } from "../english-words.data.js";
import { spellCardinal } from "../../spell-number.util.js";

/**
 * Spells an integer as an ordinal. This is `toWords` with `kind: "ordinal"`.
 */
export function toOrdinalWords(parameters: {
    value: number | bigint;
}): string | undefined {
    return spellCardinal({
        value: parameters.value,
        language: englishWords,
        ordinal: true,
    });
}
