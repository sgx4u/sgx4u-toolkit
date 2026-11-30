import { unicodeScriptNames } from "../../data/script-names.data.js";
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

const extensionPatternByScript = new Map<string, RegExp>();
const extensionsByCodePoint = new Map<number, readonly string[]>();

function extensionPattern(scriptName: string): RegExp {
    const cached = extensionPatternByScript.get(scriptName);
    if (cached !== undefined) return cached;
    const pattern = new RegExp(`\\p{Script_Extensions=${scriptName}}`, "u");
    extensionPatternByScript.set(scriptName, pattern);
    return pattern;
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
        if (extensionPattern(scriptName).test(character))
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
    const first = sets[0];
    if (first === undefined) return new Set();
    let current = new Set(first.augmented);
    for (let index = 1; index < sets.length; index += 1) {
        const next = sets[index]?.augmented;
        if (next === undefined) continue;
        current = new Set([...current].filter((name) => next.has(name)));
        if (current.size === 0) return current;
    }
    return current;
}

function sorted(names: Iterable<string>): string[] {
    return [...new Set(names)].sort();
}

function isRealScript(name: string): boolean {
    return !Object.hasOwn(coverMembers, name);
}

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
