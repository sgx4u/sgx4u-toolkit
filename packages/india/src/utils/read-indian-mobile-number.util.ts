const subscriberNumberPattern = /^[6-9]\d{9}$/;

/**
 * Returns `+91` and the ten-digit subscriber number, or `undefined`.
 *
 * A leading `+91`, `91`, or `0` is accepted. A single space or hyphen may
 * separate digit groups. `+` is accepted only as the prefix `+91`.
 */
export function readIndianMobileNumber(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    if (trimmed.length === 0) return undefined;

    if (trimmed.startsWith("+")) {
        if (!trimmed.startsWith("+91")) return undefined;
        const subscriber = readSubscriber(trimmed.slice(3));
        if (subscriber === undefined) return undefined;
        return `+91${subscriber}`;
    }

    const digits = readDigits(trimmed);
    if (digits === undefined) return undefined;
    // Ten digits are the subscriber number, including one that starts with 9.
    // Eleven digits with a leading 0 are the trunk prefix. Twelve digits with
    // a leading 91 are the country code. A shorter 91 is not a prefix.
    if (subscriberNumberPattern.test(digits)) return `+91${digits}`;
    if (
        digits.length === 11 &&
        digits.startsWith("0") &&
        subscriberNumberPattern.test(digits.slice(1))
    ) {
        return `+91${digits.slice(1)}`;
    }
    if (
        digits.length === 12 &&
        digits.startsWith("91") &&
        subscriberNumberPattern.test(digits.slice(2))
    ) {
        return `+91${digits.slice(2)}`;
    }

    return undefined;
}

function readSubscriber(value: string): string | undefined {
    const digits = readDigits(stripOneSeparator(value));
    if (digits === undefined || !subscriberNumberPattern.test(digits)) {
        return undefined;
    }
    return digits;
}

/**
 * Drops one space or hyphen after `+91`.
 *
 * The `+` and `91` stay adjacent. A second separator is rejected later,
 * so `+91  9876543210` is not a mobile number.
 */
function stripOneSeparator(value: string): string {
    if (value.startsWith(" ") || value.startsWith("-")) return value.slice(1);
    return value;
}

function readDigits(value: string): string | undefined {
    if (value.length === 0) return undefined;

    let digits = "";
    let previousWasSeparator = false;

    for (let index = 0; index < value.length; index += 1) {
        const character = value.charAt(index);
        if (character >= "0" && character <= "9") {
            digits += character;
            previousWasSeparator = false;
            continue;
        }
        if (character === " " || character === "-") {
            if (previousWasSeparator || digits.length === 0) return undefined;
            previousWasSeparator = true;
            continue;
        }
        return undefined;
    }

    if (previousWasSeparator) return undefined;
    return digits;
}
