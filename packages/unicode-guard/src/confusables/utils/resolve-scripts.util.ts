import { unicodeScriptNames } from "../../data/script-names.data.js";
import { scriptPattern } from "../../utils/script-pattern.util.js";
import { readCodePoint } from "../../utils/read-code-point.util.js";

/**
 * UTS #39 augmented-script identifiers, spelled out instead of Jpan, Kore,
 * Hanb, and Hntl. They are used only to compute the intersection. Public
 * results use Unicode Script long names.
 */
const japaneseCover = "Japanese";
const koreanCover = "Korean";
const hanWithBopomofoCover = "HanWithBopomofo";
const hanWithLatinCover = "HanWithLatin";

const coverMembers: Readonly<Record<string, readonly string[]>> = {
    [japaneseCover]: ["Han", "Hiragana", "Katakana"],
    [koreanCover]: ["Han", "Hangul"],
    [hanWithBopomofoCover]: ["Han", "Bopomofo"],
    [hanWithLatinCover]: ["Han", "Latin"],
};

interface AugmentedScriptSet {
    explicit: readonly string[];
    augmented: ReadonlySet<string>;
}

const extensionsByCodePoint = new Map<number, readonly string[]>();

/**
 * Resolved scripts for `text`, using UTS #39 augmented Script_Extensions.
 *
 * When the intersection is empty, the result is every explicit script that
 * appears, so a mixed string still names its scripts. Common and Inherited
 * characters contribute nothing.
 */
export function resolvedScriptNames(text: string): string[] {
    const sets = collectScriptSets(text);
    if (sets.length === 0) return [];

    const intersection = intersectAugmented(sets);
    if (intersection.size === 0) {
        return sorted(sets.flatMap((set) => set.explicit));
    }

    const realNames = [...intersection].filter(isRealScript);
    if (realNames.length > 0) return sorted(realNames);

    const members = new Set<string>();
    for (const name of intersection) {
        const covered = coverMembers[name];
        if (covered === undefined) continue;
        for (const member of covered) {
            if (sets.some((set) => set.explicit.includes(member))) {
                members.add(member);
            }
        }
    }
    return sorted(members);
}

/**
 * UTS #39 mixed-script detection at the highly restrictive level.
 *
 * A string is not mixed when its resolved script set is non-empty, or when
 * the remainder after removing Latin is covered by Japanese, Korean, or
 * Han with Bopomofo.
 */
export function isHighlyRestrictive(text: string): boolean {
    const sets = collectScriptSets(text);
    if (sets.length === 0) return true;
    if (intersectAugmented(sets).size > 0) return true;

    const withoutLatin = sets.filter((set) => !set.augmented.has("Latin"));
    return (
        withoutLatin.every((set) => set.augmented.has(japaneseCover)) ||
        withoutLatin.every((set) => set.augmented.has(hanWithBopomofoCover)) ||
        withoutLatin.every((set) => set.augmented.has(koreanCover))
    );
}

function collectScriptSets(text: string): AugmentedScriptSet[] {
    const sets: AugmentedScriptSet[] = [];
    let index = 0;
    while (index < text.length) {
        const current = readCodePoint(text, index);
        if (current === undefined) break;
        index = current.nextIndex;
        const explicit = explicitExtensions(current.codePoint);
        if (explicit.length === 0) continue;
        sets.push(augment(explicit));
    }
    return sets;
}

function intersectAugmented(sets: readonly AugmentedScriptSet[]): Set<string> {
    let current: Set<string> | undefined;
    for (const { augmented } of sets) {
        current =
            current === undefined
                ? new Set(augmented)
                : new Set([...current].filter((name) => augmented.has(name)));
        if (current.size === 0) break;
    }
    return current ?? new Set();
}

function sorted(names: Iterable<string>): string[] {
    return [...new Set(names)].sort();
}

function isRealScript(name: string): boolean {
    return !Object.hasOwn(coverMembers, name);
}

function explicitExtensions(codePoint: number): readonly string[] {
    if (extensionsByCodePoint.has(codePoint)) {
        return extensionsByCodePoint.get(codePoint) ?? [];
    }
    if (codePoint >= 0xd800 && codePoint <= 0xdfff) {
        extensionsByCodePoint.set(codePoint, []);
        return [];
    }

    const character = String.fromCodePoint(codePoint);
    const names: string[] = [];
    for (const scriptName of unicodeScriptNames) {
        if (scriptPattern("Script_Extensions", scriptName)?.test(character))
            names.push(scriptName);
    }
    extensionsByCodePoint.set(codePoint, names);
    return names;
}

function augment(explicit: readonly string[]): AugmentedScriptSet {
    const augmented = new Set<string>(explicit);
    if (explicit.includes("Han")) {
        augmented.add(hanWithBopomofoCover);
        augmented.add(hanWithLatinCover);
        augmented.add(japaneseCover);
        augmented.add(koreanCover);
    }
    if (explicit.includes("Hiragana") || explicit.includes("Katakana")) {
        augmented.add(japaneseCover);
    }
    if (explicit.includes("Hangul")) augmented.add(koreanCover);
    if (explicit.includes("Bopomofo")) augmented.add(hanWithBopomofoCover);
    if (explicit.includes("Latin")) augmented.add(hanWithLatinCover);
    return { explicit, augmented };
}
