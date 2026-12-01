import { readStringCall } from "../utils/read-call.util.js";
import {
    readLocaleOption,
    readUnit,
    splitIntoUnits,
} from "../utils/units.util.js";
import type { GetStringLengthOptionsType } from "./get-string-length.type.js";

/**
 * Counts `value` in the chosen unit.
 *
 * The default unit is a grapheme, so a family emoji counts as one. The
 * input is not changed.
 *
 * @returns The count, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `unit` is not a known unit.
 * @throws {@link TypeError} When `unit` is present and is not a string.
 * @example
 * getStringLength({ value: "a😀" }); // 2
 */
export function getStringLength(
    options: GetStringLengthOptionsType,
): number | undefined {
    const resolved = readStringCall({
        valueOrOptions: options,
        readOptions: (record) => ({
            unit: readUnit({
                value: record.unit,
                functionName: "getStringLength",
            }),
            locale: readLocaleOption({
                record: record,
                functionName: "getStringLength",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return splitIntoUnits({
        value: resolved.value,
        unit: resolved.options.unit,
        locale: resolved.options.locale,
    }).length;
}
