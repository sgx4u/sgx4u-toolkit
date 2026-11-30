import { maskString } from "@sgx4u/string";

// Below this length the last four characters are too much of the value.
const shortestValueWithVisibleEnd = 12;
const visibleEndLength = 4;

/**
 * Masks every character except the last four, or every character when the
 * value is shorter than 12 characters.
 */
export function maskValue(value: string): string {
    const unmaskedEndLength =
        value.length >= shortestValueWithVisibleEnd ? visibleEndLength : 0;
    return maskString({ value, unmaskedEndLength }) ?? "*".repeat(value.length);
}
