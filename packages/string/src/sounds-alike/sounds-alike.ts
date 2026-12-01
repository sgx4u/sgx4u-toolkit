import { isOptionsRecord, readEnum } from "../utils/assertions.util.js";
import { getDoubleMetaphone } from "../get-double-metaphone/get-double-metaphone.js";
import { getMetaphone } from "../get-metaphone/get-metaphone.js";
import { getSoundex } from "../get-soundex/get-soundex.js";
import type {
    SoundsAlikeAlgorithmType,
    SoundsAlikeOptionsType,
} from "./sounds-alike.type.js";

const algorithms = ["soundex", "metaphone", "double-metaphone"] as const;

/**
 * Reports whether two words share a phonetic code.
 *
 * `"soundex"` and `"metaphone"` match when the codes are equal.
 * `"double-metaphone"` matches when any primary or secondary code of one
 * word equals any code of the other, so `Smith` and `Schmidt` match.
 * A value that cannot be encoded does not match. A non-string returns
 * `false`. The inputs are not changed.
 *
 * @throws {@link RangeError} When `algorithm` is not a known algorithm.
 * @throws {@link TypeError} When `algorithm` is present and is not a string.
 */
export function soundsAlike(options: SoundsAlikeOptionsType): boolean {
    if (!isOptionsRecord(options)) return false;

    const algorithm = readEnum({
        name: "algorithm",
        value: options.algorithm,
        allowed: algorithms,
        fallback: "double-metaphone",
        functionName: "soundsAlike",
    });
    if (
        typeof options.first !== "string" ||
        typeof options.second !== "string"
    ) {
        return false;
    }

    return codesMatch({
        first: options.first,
        second: options.second,
        algorithm,
    });
}

function codesMatch({
    first,
    second,
    algorithm,
}: {
    first: string;
    second: string;
    algorithm: SoundsAlikeAlgorithmType;
}): boolean {
    if (algorithm === "soundex") {
        const left = getSoundex(first);
        const right = getSoundex(second);
        return left !== undefined && left === right;
    }

    if (algorithm === "metaphone") {
        const left = getMetaphone(first);
        const right = getMetaphone(second);
        return left !== undefined && left === right;
    }

    const left = getDoubleMetaphone(first);
    const right = getDoubleMetaphone(second);
    if (left === undefined || right === undefined) return false;

    const leftCodes = [left.primary, left.secondary];
    const rightCodes = [right.primary, right.secondary];
    return leftCodes.some(
        (leftCode) => leftCode.length > 0 && rightCodes.includes(leftCode),
    );
}
