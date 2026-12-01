import { isOptionsRecord, readEnum } from "../utils/assertions.util.js";
import { getPluralRules } from "../utils/intl-cache.util.js";
import { readLocale, type LocaleArgumentType } from "../utils/locale.util.js";
import type { GetPluralCategoryOptionsType } from "./get-plural-category.type.js";

const pluralTypes = ["cardinal", "ordinal"] as const;

/**
 * Returns the `Intl.PluralRules` category for a count.
 *
 * An omitted locale uses the runtime locale. A count that is not a finite
 * number returns `undefined` and does not throw. The input is not changed.
 *
 * @throws {@link RangeError} When `type` is not `"cardinal"` or `"ordinal"`, or a provided locale is empty.
 * @throws {@link TypeError} When `type` or `locale` is present and has the wrong type.
 */
export function getPluralCategory(
    options: GetPluralCategoryOptionsType,
): Intl.LDMLPluralRule | undefined {
    if (!isOptionsRecord(options)) return undefined;

    const type = readEnum({
        name: "type",
        value: options.type,
        allowed: pluralTypes,
        fallback: "cardinal",
        functionName: "getPluralCategory",
    });
    const locale = readCategoryLocale(options.locale);
    if (typeof options.count !== "number" || !Number.isFinite(options.count)) {
        return undefined;
    }

    return getPluralRules({ locale, type }).select(options.count);
}

/**
 * @param value - `undefined` keeps the runtime locale.
 * @returns The locale `Intl` should use.
 */
function readCategoryLocale(value: unknown): LocaleArgumentType | undefined {
    if (value === undefined) return undefined;

    return readLocale({ value: value, functionName: "getPluralCategory" });
}
