/**
 * Groups the digits in `value` into fours.
 *
 * Non-digits are dropped. Groups are separated by one space. The last
 * group may be shorter than four. A value with no digits, and a non-string,
 * return `undefined`. The check digit is not verified. The input is not
 * changed.
 */
export function formatCreditCardNumber(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    const digits = value.replace(/\D/gu, "");
    if (digits.length === 0) return undefined;

    return groupsOf({ text: digits, size: 4 });
}

/** Splits `text` into groups of `size` and joins them with spaces. */
function groupsOf({ text, size }: { text: string; size: number }): string {
    const groups: string[] = [];
    for (let index = 0; index < text.length; index += size) {
        groups.push(text.slice(index, index + size));
    }

    return groups.join(" ");
}
