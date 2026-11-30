/** Arguments for `toCurrencyWords`. */
export type ToCurrencyWordsArgumentsType = {
    /**
     * The currency amount to spell.
     */
    value: number;
    /**
     * ISO 4217 currency code.
     */
    currency: string;
    /**
     * `"plain"` spells the amount in words. `"cheque"` uses the cheque line.
     *
     * @defaultValue `"plain"`
     */
    style?: "plain" | "cheque";
};
