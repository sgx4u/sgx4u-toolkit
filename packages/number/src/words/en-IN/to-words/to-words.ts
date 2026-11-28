import { indianWords } from "../indian-words.data.js";
import { spellCardinal } from "../../spell-number.util.js";

/**
 * Spells a number in Indian English, thousand through shankh (below 10^19). Integers and values with at most two decimal places are supported. A fractional value is read as `point` plus each digit.
 */
export function toWords(parameters: {
    value: number | bigint;
    kind?: "cardinal" | "ordinal";
}): string | undefined {
    const kind = parameters.kind ?? "cardinal";
    if (kind !== "cardinal" && kind !== "ordinal") return undefined;

    return spellCardinal({
        value: parameters.value,
        language: indianWords,
        ordinal: kind === "ordinal",
    });
}
