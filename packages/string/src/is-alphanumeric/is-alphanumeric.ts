import { readOptionalString } from "../utils/assertions.util.js";
import { letterGraphemePattern } from "../utils/letter-script.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { IsAlphanumericOptionsType } from "./is-alphanumeric.type.js";
import { formatExpectedError } from "@sgx4u/internal";

/**
 * Reports whether every grapheme is a letter or a decimal digit.
 *
 * The locale rule matches `isAlpha`, and digits are allowed as well.
 * An empty string returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When `locale` is present and is not a string.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function isAlphanumeric(value: unknown): boolean;
export function isAlphanumeric(options: IsAlphanumericOptionsType): boolean;
export function isAlphanumeric(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLetterLocale(record.locale),
        }),
    });
    if (resolved === undefined || resolved.value.length === 0) return false;

    const pattern = letterGraphemePattern({
        locale: resolved.options.locale,
        allowDigits: true,
    });
    if (resolved.options.locale === "ascii") {
        return pattern.test(resolved.value);
    }

    return splitIntoUnits({ value: resolved.value, unit: "grapheme" }).every(
        (grapheme) => pattern.test(grapheme),
    );
}

/**
 * Reads the optional locale and rejects an empty string.
 *
 * @returns The locale, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `value` is present and is not a string.
 * @throws {@link RangeError} When `value` is `""`.
 */
function readLetterLocale(value: unknown): string | undefined {
    const locale = readOptionalString({
        name: "locale",
        value,
        functionName: "isAlphanumeric",
    });
    if (locale === "") {
        throw new RangeError(
            formatExpectedError(
                "isAlphanumeric",
                "locale",
                "a non-empty string",
                locale,
            ),
        );
    }

    return locale;
}
