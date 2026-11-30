import { isPostalCode } from "@sgx4u/string/validators/locale";

const spacedPinCodePattern = /^(\d{3}) (\d{3})$/;

/**
 * Returns the six PIN digits.
 *
 * One space in the `NNN NNN` position is removed here. The digit pattern,
 * including a first digit of 1 to 9, is `isPostalCode` for India.
 */
export function readPINCode(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    const compact = spacedPinCodePattern.test(trimmed)
        ? trimmed.slice(0, 3) + trimmed.slice(4)
        : trimmed;
    if (!isPostalCode({ value: compact, country: "IN" })) return undefined;

    return compact;
}
