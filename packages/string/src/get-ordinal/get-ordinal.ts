import { formatExpectedError } from "@sgx4u/internal";

import {
    englishOrdinal,
    readEnglishLocale,
    readOrdinalCount,
} from "../utils/inflection.util.js";
import { isOptionsRecord } from "../utils/assertions.util.js";
import type { GetOrdinalOptionsType } from "./get-ordinal.type.js";

/**
 * Writes an English ordinal such as `1st`, `2nd`, `3rd`, or `11th`.
 *
 * `count` must be a safe integer. The suffix follows the English rule:
 * `11`, `12`, and `13` use `th`. The input object is not changed.
 *
 * @param options - The integer and an optional English locale.
 * @throws {@link TypeError} When `count` is missing or is not a number, or the argument is not an object.
 * @throws {@link RangeError} When `count` is not a safe integer, or `locale` is not English.
 */
export function getOrdinal(options: GetOrdinalOptionsType): string {
    if (!isOptionsRecord(options)) {
        throw new TypeError(
            formatExpectedError("getOrdinal", "count", "a number", options),
        );
    }

    const count = readOrdinalCount({
        value: options.count,
        functionName: "getOrdinal",
    });
    readEnglishLocale({ value: options.locale, functionName: "getOrdinal" });
    return englishOrdinal(count);
}
