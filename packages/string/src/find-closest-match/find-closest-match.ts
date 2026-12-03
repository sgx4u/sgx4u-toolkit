import { readEnum, readFiniteNumber } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readOptionsCall } from "../utils/read-call.util.js";
import type {
    ClosestMatchType,
    SimilarityAlgorithmType,
} from "../types/string-unit.type.js";
import { getSimilarity } from "../get-similarity/get-similarity.js";
import type { FindClosestMatchOptionsType } from "./find-closest-match.type.js";

const similarityAlgorithms = [
    "jaro-winkler",
    "dice",
    "normalized-levenshtein",
] as const;

/** Settings after checks have been applied. */
type FindClosestMatchSettingsType = {
    algorithm: SimilarityAlgorithmType;
    /** Scores below this value are skipped. */
    minimumScore: number;
    /** The candidate list. Entries that are not strings are skipped. */
    candidates: readonly unknown[];
};

/**
 * Returns the candidate closest to `value`.
 *
 * The highest score wins. When two scores are equal, the earlier candidate
 * wins. An empty candidate list returns `undefined`. A score below
 * `minimumScore` is skipped. Candidates that are not strings are skipped.
 * A non-string `value` returns `undefined`. The candidate list is not
 * changed.
 *
 * @throws {@link TypeError} When `candidates` is not an array, or `minimumScore` is not a number.
 * @throws {@link RangeError} When `algorithm` is unknown, or `minimumScore` is not finite.
 */
export function findClosestMatch(
    options: FindClosestMatchOptionsType,
): ClosestMatchType | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: readFindClosestMatchOptions,
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return selectClosest({
        value: resolved.record.value,
        candidates: resolved.options.candidates,
        algorithm: resolved.options.algorithm,
        minimumScore: resolved.options.minimumScore,
    });
}

/** @returns Checked search settings. */
function readFindClosestMatchOptions(
    record: Record<string, unknown>,
): FindClosestMatchSettingsType {
    return {
        algorithm: readEnum({
            name: "algorithm",
            value: record.algorithm,
            allowed: similarityAlgorithms,
            fallback: "jaro-winkler",
            functionName: "findClosestMatch",
        }),
        minimumScore: readFiniteNumber({
            name: "minimumScore",
            value: record.minimumScore,
            fallback: 0,
            functionName: "findClosestMatch",
        }),
        candidates: readCandidates(record.candidates),
    };
}

/**
 * @param candidates - The candidate list, including non-strings that will be skipped.
 * @returns The best qualifying candidate, or `undefined`.
 */
function selectClosest({
    value,
    candidates,
    algorithm,
    minimumScore,
}: {
    value: string;
    candidates: readonly unknown[];
    algorithm: SimilarityAlgorithmType;
    minimumScore: number;
}): ClosestMatchType | undefined {
    let best: ClosestMatchType | undefined;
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

        if (best === undefined || score > best.score) {
            best = { value: candidate, index, score };
        }
    }

    return best;
}

/** @returns The same array. It is not copied and not changed. */
function readCandidates(value: unknown): readonly unknown[] {
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "findClosestMatch",
                "candidates",
                "an array",
                value,
            ),
        );
    }

    return value;
}
