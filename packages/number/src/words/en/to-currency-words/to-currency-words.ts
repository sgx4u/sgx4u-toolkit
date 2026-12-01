import type { ToCurrencyWordsArgumentsType } from "./to-currency-words.type.js";
import { englishWords } from "../english-words.data.js";
import { spellCurrency } from "../../spell-number.util.js";

/**
 * Spells a currency amount. `USD`, `EUR`, `GBP`, and `INR` have unit names. Another three-letter code uses the code as the major unit and `minor` for the hundredth.
 *
 * @throws {@link RangeError} When `currency` is not a three-letter code and is not in the locale table.
 */
export function toCurrencyWords(
    toCurrencyWordsArguments: ToCurrencyWordsArgumentsType,
): string | undefined {
    const style = toCurrencyWordsArguments.style ?? "plain";
    if (style !== "plain" && style !== "cheque") return undefined;

    return spellCurrency({
        value: toCurrencyWordsArguments.value,
        currency: toCurrencyWordsArguments.currency,
        style,
        language: englishWords,
        functionName: "toCurrencyWords",
    });
}
