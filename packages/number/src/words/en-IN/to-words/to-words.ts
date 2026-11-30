import type { ToWordsArgumentsType } from "./to-words.type.js";
import { indianWords } from "../indian-words.data.js";
import { spellCardinal } from "../../spell-number.util.js";

/**
 * Spells a number in Indian English, thousand through shankh (below 10^19). Integers and values with at most two decimal places are supported. A fractional value is read as `point` plus each digit.
 */
export function toWords(
    toWordsArguments: ToWordsArgumentsType,
): string | undefined {
    const kind = toWordsArguments.kind ?? "cardinal";
    if (kind !== "cardinal" && kind !== "ordinal") return undefined;

    return spellCardinal({
        value: toWordsArguments.value,
        language: indianWords,
        ordinal: kind === "ordinal",
    });
}
