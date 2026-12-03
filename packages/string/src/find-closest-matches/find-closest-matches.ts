import {
    readEnum,
    readFiniteNumber,
    readInteger,
} from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readOptionsCall } from "../utils/read-call.util.js";
import type {
    ClosestMatchType,
    SimilarityAlgorithmType,
} from "../types/string-unit.type.js";
import { getSimilarity } from "../get-similarity/get-similarity.js";
import type { FindClosestMatchesOptionsType } from "./find-closest-matches.type.js";

const similarityAlgorithms = [
    "jaro-winkler",
    "dice",
    "normalized-levenshtein",
] as const;

/** Settings after checks have been applied. */
type FindClosestMatchesSettingsType = {
    algorithm: SimilarityAlgorithmType;
    /** Scores below this value are skipped. */
    minimumScore: number;
    /** How many matches to keep. */
    limit: number;
    /** The candidate list. Entries that are not strings are skipped. */
    candidates: readonly unknown[];
};

/**
 * Returns the closest candidates, best first.
 *
 * An empty candidate list returns an empty array. A score below
 * `minimumScore` is skipped. Candidates that are not strings are skipped.
 * A tie keeps the earlier candidate first. A non-string `value` returns
 * `undefined`. The candidate list is not changed.
 *
 * @throws {@link TypeError} When `candidates` is not an array, or a number option has the wrong type.
 * @throws {@link RangeError} When `algorithm` is unknown, `minimumScore` is not finite, or `limit` is negative or not an integer.
 */
export function findClosestMatches(
    options: FindClosestMatchesOptionsType,
): ClosestMatchType[] | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: readFindClosestMatchesOptions,
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return selectClosest({
        value: resolved.record.value,
        candidates: resolved.options.candidates,
        algorithm: resolved.options.algorithm,
        minimumScore: resolved.options.minimumScore,
        limit: resolved.options.limit,
    });
}

/** @returns Checked search settings. */
function readFindClosestMatchesOptions(
    record: Record<string, unknown>,
): FindClosestMatchesSettingsType {
    return {
        algorithm: readEnum({
            name: "algorithm",
            value: record.algorithm,
            allowed: similarityAlgorithms,
            fallback: "jaro-winkler",
            functionName: "findClosestMatches",
        }),
        minimumScore: readFiniteNumber({
            name: "minimumScore",
            value: record.minimumScore,
            fallback: 0,
            functionName: "findClosestMatches",
        }),
        limit: readInteger({
            name: "limit",
            value: record.limit,
            minimum: 0,
            maximum: undefined,
            fallback: 5,
            functionName: "findClosestMatches",
        }),
        candidates: readCandidates(record.candidates),
    };
}

/**
 * @param candidates - It is not changed.
 * @param limit - How many matches to keep.
 * @returns A new array, best first.
 */
function selectClosest({
    value,
    candidates,
    algorithm,
    minimumScore,
    limit,
}: {
    value: string;
    candidates: readonly unknown[];
    algorithm: SimilarityAlgorithmType;
    minimumScore: number;
    limit: number;
}): ClosestMatchType[] {
    const matches: ClosestMatchType[] = [];
    for (let index = 0; index < candidates.length; index += 1) {
        const candidate = candidates[index];
        if (typeof candidate !== "string") {
            continue;
        }

        const score = getSimilarity({
            first: value,
            second: candidate,
            algorithm,
        });
        if (score === undefined || score < minimumScore) {
            continue;
        }

        matches.push({ value: candidate, index, score });
    }

    matches.sort((left, right) => {
        if (left.score !== right.score) return right.score - left.score;

        return left.index - right.index;
    });
    return matches.slice(0, limit);
}

/** @returns The same array. It is not copied and not changed. */
function readCandidates(value: unknown): readonly unknown[] {
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "findClosestMatches",
                "candidates",
                "an array",
                value,
            ),
        );
    }

    return value;
}
