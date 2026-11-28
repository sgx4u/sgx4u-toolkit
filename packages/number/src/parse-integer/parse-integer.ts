import { parsePlainNumber } from "../utils/parse-text.util.js";

/**
 * Parses a finite integer with {@link parseNumber}. Fractions and other invalid input return `undefined`.
 */
export function parseInteger(value: unknown): number | undefined {
    const parsed = parsePlainNumber(value);
    if (parsed === undefined || !Number.isInteger(parsed)) return undefined;

    return parsed;
}
