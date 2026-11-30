/**
 * Returns the national significant number: the digits after the country
 * code, or after the trunk `0` when there is no country code.
 */
export function readNationalSignificantNumber({
    value,
    countryCode,
}: {
    value: string;
    countryCode: string;
}): string {
    const digits = value.replace(/\D/g, "");
    if (value.startsWith("+")) {
        const afterCountryCode = digits.slice(countryCode.length);
        // `+44 (0)20 ...` writes the trunk 0 in parentheses after the code.
        return value.includes("(0)")
            ? afterCountryCode.slice(1)
            : afterCountryCode;
    }
    return digits.startsWith("0") ? digits.slice(1) : digits;
}

/** Whether every `(` has a `)`, so `020) 7946 0958` is not taken for a number. */
export function hasBalancedParentheses(value: string): boolean {
    return value.split("(").length === value.split(")").length;
}
