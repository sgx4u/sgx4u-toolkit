import { readOptionsCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetLongestCommonSubstringOptionsType } from "./get-longest-common-substring.type.js";

/**
 * Returns the longest contiguous shared substring.
 *
 * The substring is a run of whole graphemes. Ties keep the first
 * occurrence in `first`. No shared substring returns `""`. A non-string
 * returns `undefined`. The inputs are not changed.
 */
export function getLongestCommonSubstring(
    options: GetLongestCommonSubstringOptionsType,
): string | undefined {
    const resolved = readOptionsCall({ options, readOptions: () => ({}) });
    if (
        resolved === undefined ||
        typeof resolved.record.first !== "string" ||
        typeof resolved.record.second !== "string"
    ) {
        return undefined;
    }

    const firstUnits = splitIntoUnits({
        value: resolved.record.first,
        unit: "grapheme",
    });
    const secondUnits = splitIntoUnits({
        value: resolved.record.second,
        unit: "grapheme",
    });
    let bestStart = 0;
    let bestLength = 0;
    for (let start = 0; start < firstUnits.length; start += 1) {
        const room = firstUnits.length - start;
        for (let length = bestLength + 1; length <= room; length += 1) {
            const candidate = firstUnits.slice(start, start + length);
            if (!containsUnits({ units: secondUnits, candidate })) {
                break;
            }
            bestStart = start;
            bestLength = length;
        }
    }

    return firstUnits.slice(bestStart, bestStart + bestLength).join("");
}

/**
 * Whether `units` contains `candidate` as a contiguous run.
 *
 * @param units - The text to search, already split into graphemes.
 */
function containsUnits({
    units,
    candidate,
}: {
    units: readonly string[];
    candidate: readonly string[];
}): boolean {
    if (candidate.length === 0) return true;

    const lastStart = units.length - candidate.length;
    for (let index = 0; index <= lastStart; index += 1) {
        let matches = true;
        for (let offset = 0; offset < candidate.length; offset += 1) {
            if (units[index + offset] !== candidate[offset]) {
                matches = false;
                break;
            }
        }

        if (matches) return true;
    }

    return false;
}
