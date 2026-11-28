import { jaroWinklerSimilarity } from "../utils/distance.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetJaroWinklerSimilarityOptionsType } from "./get-jaro-winkler-similarity.type.js";

/**
 * Returns the Jaro-Winkler similarity of two strings, from 0 to 1.
 *
 * Units are graphemes. Equal strings score 1, including two empty
 * strings. A non-string input returns `undefined`. The inputs are not
 * changed.
 */
export function getJaroWinklerSimilarity(
    options: GetJaroWinklerSimilarityOptionsType,
): number | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: readEmptyOptions,
    });
    if (resolved === undefined) return undefined;

    const first = resolved.record.first;
    const second = resolved.record.second;
    if (typeof first !== "string" || typeof second !== "string") {
        return undefined;
    }

    return jaroWinklerSimilarity({
        left: splitIntoUnits({ value: first, unit: "grapheme" }),
        right: splitIntoUnits({ value: second, unit: "grapheme" }),
    });
}

/**
 * @param _record - This function has no optional fields.
 * @returns An empty settings object.
 */
function readEmptyOptions(
    _record: Record<string, unknown>,
): Record<string, never> {
    return {};
}
