import { describeReceived } from "../utils/describe-received.util.js";
import {
    formatEnglishCount,
    readCount,
    readEnglishLocale,
} from "../utils/inflection.util.js";
import { isOptionsRecord } from "../utils/assertions.util.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
import type { FormatCountOptionsType } from "./format-count.type.js";

/** Settings after checks have been applied. */
type FormatCountSettingsType = {
    /** A finite count. */
    count: number;
    /** An English locale passed to `Intl.NumberFormat`. */
    locale: LocaleArgumentType;
};

/**
 * Formats a count and the matching English noun.
 *
 * `1` uses the singular and every other finite count uses the plural. The
 * number is formatted with `Intl.NumberFormat`. The noun is not changed
 * before it is copied into the result, and rule tables are not changed.
 *
 * @param options - The noun, the count, and an optional English locale.
 * @returns Text such as `1 apple` or `2 apples`, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `count` is missing or is not a number, or the argument is not an object.
 * @throws {@link RangeError} When `count` is not finite, or `locale` is not English.
 */
export function formatCount(
    options: FormatCountOptionsType,
): string | undefined {
    if (!isOptionsRecord(options)) {
        throw new TypeError(
            `count must be a number. Received ${describeReceived(options)}.`,
        );
    }

    const settings = readFormatCountOptions(options);
    if (typeof options.value !== "string") return undefined;

    return formatEnglishCount({
        word: options.value,
        count: settings.count,
        locale: settings.locale,
    });
}

/** @returns The checked count and locale. */
function readFormatCountOptions(
    record: Record<string, unknown>,
): FormatCountSettingsType {
    return {
        count: readCount({ value: record.count }),
        locale: readEnglishLocale(record.locale),
    };
}
