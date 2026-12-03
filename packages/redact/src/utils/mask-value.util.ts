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
    // `maskString` returns undefined only when `value` is not a string.
    return maskString({ value, unmaskedEndLength }) as string;
}
