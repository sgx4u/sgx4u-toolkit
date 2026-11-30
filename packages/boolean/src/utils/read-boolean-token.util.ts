import { localeLowerCase } from "./locale-case.util.js";
import type { ResolvedParseSettingsType } from "./resolve-parse-settings.util.js";

/**
 * QWERTY neighbors for a–z, in alphabet order, not including the letter.
 *
 * One wrong neighboring key is the typo `lenient` accepts for `yes` and `no`.
 */
const neighborGroups: readonly string[] = [
    "qwszx",
    "fghvn",
    "sdfxv",
    "wersfxcv",
    "wrsdf",
    "ertdgcvb",
    "rtyfhvbn",
    "tyugjbnm",
    "uojkl",
    "yuihknm",
    "uiojlm",
    "iopk",
    "hjkn",
    "ghjbm",
    "ipkl",
    "ol",
    "was",
    "etdfg",
    "qweadzxc",
    "ryfgh",
    "yihjk",
    "dfgcb",
    "qeasd",
    "asx",
    "tughj",
    "asx",
];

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

    const englishForm = settings.caseSensitive
        ? comparable
        : comparable.toLowerCase();

    if (settings.truthy.has(englishForm)) return true;
    if (settings.falsy.has(englishForm)) return false;

    const localizedForm = localizedFold({ comparable, settings });

    if (settings.localeTruthy.has(localizedForm)) return true;
    if (settings.localeFalsy.has(localizedForm)) return false;
    if (settings.customTruthy.has(localizedForm)) return true;
    if (settings.customFalsy.has(localizedForm)) return false;

    if (settings.lenient) return matchesLenientYesOrNo(englishForm);

    return undefined;
}

/**
 * Folds `comparable` the way locale and custom words were stored.
 *
 * @param comparable - The candidate, already trimmed when trim is on.
 */
function localizedFold({
    comparable,
    settings,
}: {
    comparable: string;
    settings: ResolvedParseSettingsType;
}): string {
    if (settings.caseSensitive) return comparable;
    if (settings.locale !== undefined) {
        return localeLowerCase({ text: comparable, locale: settings.locale });
    }

    return comparable.toLowerCase();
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
 * character is a QWERTY neighbor of the intended one. `yss` matches `yes`
 * because `s` is next to `e`. `mo` matches `no` because `m` is next to `n`.
 * An extra letter, a missing letter, or a swap does not match.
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
    const neighbors = neighborGroups[left.charCodeAt(0) - 97];
    return neighbors !== undefined && neighbors.includes(right);
}
