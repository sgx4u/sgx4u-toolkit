import { postalCodePatternByCountry } from "../data/postal-code-patterns.data.js";
import { readRequiredString } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsPostalCodeOptionsType } from "./is-postal-code.type.js";

export type { IsPostalCodeOptionsType } from "./is-postal-code.type.js";

/**
 * Reports whether `value` matches the postal-code shape for `country`.
 *
 * `country` is required. The patterns are the practical shapes in
 * `postalCodePatternByCountry`. The value is tested as given: spaces are
 * removed only when the pattern itself allows them. An unknown country
 * throws `RangeError`. A non-string returns `false`. The input is not
 * changed.
 *
 * A bare string has no country, so it throws. Pass `{ value, country }`.
 *
 * @throws {@link TypeError} When `country` is present and is not a string.
 * @throws {@link RangeError} When `country` is missing, empty, or not in the pattern table.
 */
export function isPostalCode(value: unknown): boolean;
export function isPostalCode(options: IsPostalCodeOptionsType): boolean;
export function isPostalCode(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            country: readCountry(record.country),
        }),
    });
    if (resolved === undefined) return false;

    const pattern = postalCodePatternByCountry[resolved.options.country];
    if (pattern === undefined) {
        throw new RangeError(
            `country must be a known postal-code country. Received ${JSON.stringify(resolved.options.country)}.`,
        );
    }

    return pattern.test(resolved.value);
}

/**
 * Reads the required country code.
 *
 * @throws {@link TypeError} When `value` is not a string.
 * @throws {@link RangeError} When `value` is missing or empty.
 */
function readCountry(value: unknown): string {
    if (value === undefined) {
        throw new RangeError("country is required. Received undefined.");
    }

    const country = readRequiredString({ name: "country", value });
    if (country.length === 0) {
        throw new RangeError(
            'country must be a non-empty string. Received "".',
        );
    }

    return country.toUpperCase();
}
