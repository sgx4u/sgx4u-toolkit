import { foldEnglishToken, foldLocaleToken } from "./locale-case.util.js";
import type { ResolvedParseSettingsType } from "./resolve-parse-settings.util.js";

/**
 * Recognizes `value` with settings that have already been validated.
 *
 * A primitive boolean is returned unchanged. The numbers `0` and `1` are
 * booleans here, and `-0` is `0`, so it is `false`. Strings use the word
 * sets. Anything else, including boxed booleans, is unrecognized.
 * `fallback` is not applied here.
 */
export function readBooleanToken({
    value,
    settings,
}: {
    value: unknown;
    settings: ResolvedParseSettingsType;
}): boolean | undefined {
    if (typeof value === "boolean") return value;
    if (typeof value === "number" && (value === 0 || value === 1)) {
        return value === 1;
    }
    if (typeof value === "string") return readStringToken({ value, settings });

    return undefined;
}

/**
 * Matches a string against the English, locale, and custom sets.
 *
 * @param value - The candidate string, before trim.
 */
function readStringToken({
    value,
    settings,
}: {
    value: string;
    settings: ResolvedParseSettingsType;
}): boolean | undefined {
    const comparable = settings.trim ? value.trim() : value;
    if (comparable.length === 0) return undefined;

    const englishForm = foldEnglishToken({
        token: comparable,
        caseSensitive: settings.caseSensitive,
    });

    if (settings.truthy.has(englishForm)) return true;
    if (settings.falsy.has(englishForm)) return false;

    const localizedForm = foldLocaleToken({
        token: comparable,
        caseSensitive: settings.caseSensitive,
        locale: settings.locale,
    });

    if (settings.localeTruthy.has(localizedForm)) return true;
    if (settings.localeFalsy.has(localizedForm)) return false;
    if (settings.customTruthy.has(localizedForm)) return true;
    if (settings.customFalsy.has(localizedForm)) return false;

    if (settings.lenient) return matchesLenientYesOrNo(englishForm);

    return undefined;
}

/**
 * Whether `candidate` is English `yes` or `no`, or one neighboring-key typo.
 *
 * Call this only after the strict word lists miss. An exact `yes` or `no`
 * is included so a `"replace"` list that dropped those words can still
 * accept them when `lenient` is set. The candidate must already be folded
 * the way English tokens are folded.
 *
 * A typo has the same length and exactly one different character, and that
 * character shares an edge or a corner with the intended one. `yss` matches
 * `yes` because `s` is next to `e`. `mo` matches `no` because `m` is next to
 * `n`. `jes` does not match, because `j` is two keys away from `y`. An extra
 * letter, a missing letter, or a swap does not match.
 *
 * @param candidate - The folded candidate. Not trimmed here.
 * @returns `true` for `yes`, `false` for `no`, or `undefined` when neither matches.
 */
function matchesLenientYesOrNo(candidate: string): boolean | undefined {
    if (isNeighborTypo({ candidate, target: "yes" })) return true;
    if (isNeighborTypo({ candidate, target: "no" })) return false;
    return undefined;
}

/**
 * Whether `candidate` is `target` or one neighboring substitution of it.
 *
 * @param target - `yes` or `no`.
 */
function isNeighborTypo({
    candidate,
    target,
}: {
    candidate: string;
    target: string;
}): boolean {
    if (candidate === target) return true;
    if (candidate.length !== target.length) return false;

    let differenceIndex = -1;

    for (let index = 0; index < candidate.length; index += 1) {
        if (candidate[index] === target[index]) continue;
        if (differenceIndex !== -1) return false;
        differenceIndex = index;
    }

    return charactersAdjacent({
        left: candidate.charAt(differenceIndex),
        right: target.charAt(differenceIndex),
    });
}

/** Whether two letters share an edge or a corner on a QWERTY keyboard. */
function charactersAdjacent({
    left,
    right,
}: {
    left: string;
    right: string;
}): boolean {
    const neighbors = neighborsByLetter.get(left);
    return neighbors !== undefined && neighbors.has(right);
}

/**
 * Letter rows of a QWERTY keyboard. Each row sits half a key right of the
 * one above, so `a` is between `q` and `w`.
 */
const keyboardRows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;

/**
 * Neighbors of each letter, including diagonals.
 *
 * Two letters are neighbors when their centers are at most one key apart.
 * `lenient` asks this only for `yes` and `no`. The map is built from the
 * rows so a copied string cannot mark `j` as next to `y`, or give `x` the
 * neighbors of `z`.
 */
const neighborsByLetter: ReadonlyMap<
    string,
    ReadonlySet<string>
> = buildKeyboardNeighbors();

function buildKeyboardNeighbors(): ReadonlyMap<string, ReadonlySet<string>> {
    const positions = new Map<string, { row: number; column: number }>();

    for (const [row, letters] of keyboardRows.entries()) {
        for (let index = 0; index < letters.length; index += 1) {
            positions.set(letters.charAt(index), {
                row,
                column: index * 2 + row,
            });
        }
    }

    const neighbors = new Map<string, ReadonlySet<string>>();

    for (const [letter, position] of positions) {
        const adjacent = new Set<string>();

        for (const [other, otherPosition] of positions) {
            if (other === letter) continue;
            if (Math.abs(otherPosition.row - position.row) > 1) continue;

            const columnDistance = Math.abs(
                otherPosition.column - position.column,
            );
            if (columnDistance <= 2) adjacent.add(other);
        }

        neighbors.set(letter, adjacent);
    }

    return neighbors;
}
