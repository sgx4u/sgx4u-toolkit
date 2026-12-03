import {
    defaultPathDelimiter,
    keyCaseValues,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import type { KeyCaseType } from "../types/object-config.type.js";
import type {
    ObjectPathType,
    PathSegmentType,
    PathStyleType,
} from "../types/path.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import { readChoice } from "../utils/describe-received.util.js";

import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import {
    canonicalInteger,
    resolvePathSegments,
} from "../utils/path-text.util.js";
import { isPlainObjectValue, isRegExpValue } from "../utils/value-kind.util.js";
import type { ConvertKeysArgumentsType } from "./convert-keys.type.js";

const convertFields = [
    "object",
    "case",
    "deep",
    "preserveConsecutiveUppercase",
    "exclude",
    "stopPaths",
    "pathStyle",
] as const;

type ConvertStateType = {
    keyCase: KeyCaseType;
    deep: boolean;
    preserveConsecutiveUppercase: boolean;
    exclude: readonly (string | RegExp)[];
    stopPaths: ReadonlySet<string>;
};

/**
 * Copies a plain object with its keys converted to another case.
 *
 * Breaks a key on an uppercase letter, on a change between a letter and a
 * digit, and on `-`, `_`, `.`, and whitespace. A leading run of `_` and `$`
 * stays as a prefix. `preserveConsecutiveUppercase` keeps a run of two or
 * more uppercase letters in its original case for `camelCase` and
 * `pascalCase`. `upper` and `lower` do not insert separators: they change the
 * case of the original text after the prefix and put the prefix back.
 * `exclude` leaves a key unchanged. `stopPaths` leaves the keys inside that
 * original path unchanged, while the path's own key may still change. A
 * stopped subtree keeps its original reference. The input is not mutated.
 * `null`, primitives, and arrays return `undefined`.
 *
 * @throws {@link RangeError} When `case` or `pathStyle` is unknown, or a stop path cannot be parsed.
 * @throws {@link TypeError} When `exclude` or `stopPaths` is not an array, or an `exclude` entry is not a string or regular expression.
 */
export function convertKeys(
    convertKeysArguments: ConvertKeysArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: convertKeysArguments,
            requiredKey: "object",
            allowedKeys: convertFields,
        })
    )
        return undefined;
    const state = resolveConvertState(convertKeysArguments);
    if (!isPlainObjectValue(convertKeysArguments.object)) return undefined;

    return convertContainer({
        source: convertKeysArguments.object,
        state,
        path: [],
        clones: new WeakMap(),
    }) as Record<string, unknown>;
}

/**
 * Reads conversion options from a recognized parameter object.
 *
 * @throws {@link RangeError} When `case` or `pathStyle` is unknown, or a stop path cannot be parsed.
 * @throws {@link TypeError} When `exclude` or `stopPaths` is not an array.
 */
function resolveConvertState(
    convertKeysArguments: Record<string, unknown>,
): ConvertStateType {
    const pathStyle = readChoice({
        functionName: "convertKeys",
        value: convertKeysArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });

    return {
        deep: convertKeysArguments.deep !== false,
        exclude: readExclude(convertKeysArguments.exclude),
        keyCase: readChoice({
            functionName: "convertKeys",
            value: convertKeysArguments.case,
            name: "case",
            allowed: keyCaseValues,
            fallback: "camelCase",
        }),
        preserveConsecutiveUppercase:
            convertKeysArguments.preserveConsecutiveUppercase === true,
        stopPaths: readStopPaths({
            value: convertKeysArguments.stopPaths,
            pathStyle,
        }),
    };
}

/**
 * Converts one plain object or copies one array.
 *
 * A stopped path returns the original container. The clone is registered
 * before children are converted, so a cycle points at the new container.
 *
 * @param path - The original path of `source`.
 * @param clones - Containers already converted during this call.
 */
function convertContainer({
    source,
    state,
    path,
    clones,
}: {
    source: object;
    state: ConvertStateType;
    path: readonly PathSegmentType[];
    clones: WeakMap<object, object>;
}): object {
    if (isStopped({ state, path })) return source;

    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) {
        return convertArray({ source, state, path, clones });
    }

    return convertPlain({
        source: source as Record<string, unknown>,
        state,
        path,
        clones,
    });
}

/**
 * Reads `exclude`.
 *
 * @returns The patterns. An omitted option is an empty list.
 * @throws {@link TypeError} When `value` is present and is not an array of strings and regular expressions.
 */
function readExclude(value: unknown): readonly (string | RegExp)[] {
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "convertKeys",
                "exclude",
                "an array of strings and regular expressions",
                value,
            ),
        );
    }

    const patterns: (string | RegExp)[] = [];
    for (let index = 0; index < value.length; index += 1) {
        const pattern = value[index];
        if (typeof pattern !== "string" && !isRegExpValue(pattern)) {
            throw new TypeError(
                formatExpectedError(
                    "convertKeys",
                    `exclude[${index}]`,
                    "a string or a regular expression",
                    pattern,
                ),
            );
        }

        patterns.push(pattern);
    }

    return patterns;
}

/**
 * Parses `stopPaths` into a set of original path identities.
 *
 * @returns Identities produced by {@link pathIdentity}.
 * @throws {@link TypeError} When `value` is present and is not an array.
 * @throws {@link RangeError} When a path cannot be parsed.
 */
function readStopPaths({
    value,
    pathStyle,
}: {
    value: unknown;
    pathStyle: PathStyleType;
}): ReadonlySet<string> {
    if (value === undefined) return new Set();
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "convertKeys",
                "stopPaths",
                "an array of paths",
                value,
            ),
        );
    }

    const identities = new Set<string>();
    for (const path of value) {
        const segments = resolvePathSegments({
            path: path as ObjectPathType,
            pathStyle,
            pathDelimiter: defaultPathDelimiter,
        });
        if (segments === undefined) {
            throw new RangeError(
                formatExpectedError(
                    "convertKeys",
                    "stopPaths",
                    "dot paths or JSON pointers",
                    path,
                ),
            );
        }

        identities.add(pathIdentity(segments));
    }

    return identities;
}

/**
 * Whether `path` names a subtree whose keys stay unchanged.
 *
 * @returns `true` when the path was listed in `stopPaths`.
 */
function isStopped({
    state,
    path,
}: {
    state: ConvertStateType;
    path: readonly PathSegmentType[];
}): boolean {
    return state.stopPaths.has(pathIdentity(path));
}

/**
 * Copies an array, converting plain objects inside it when `deep` is true.
 *
 * @param clones - Containers already converted during this call.
 * @returns A new array of the same length. Holes stay holes.
 */
function convertArray({
    source,
    state,
    path,
    clones,
}: {
    source: readonly unknown[];
    state: ConvertStateType;
    path: readonly PathSegmentType[];
    clones: WeakMap<object, object>;
}): unknown[] {
    const copy: unknown[] = [];
    clones.set(source, copy);
    copy.length = source.length;
    for (let index = 0; index < source.length; index += 1) {
        if (!Object.hasOwn(source, index)) {
            continue;
        }
        copy[index] = convertChild({
            value: source[index],
            state,
            path: [...path, index],
            clones,
        });
    }

    return copy;
}

/**
 * Copies a plain object and converts its keys.
 *
 * @param clones - Containers already converted during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 */
function convertPlain({
    source,
    state,
    path,
    clones,
}: {
    source: Record<string, unknown>;
    state: ConvertStateType;
    path: readonly PathSegmentType[];
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);
    for (const key of Object.keys(source)) {
        const stored = convertChild({
            value: source[key],
            state,
            path: [...path, segmentForKey(key)],
            clones,
        });
        writeOwnProperty({
            functionName: "convertKeys",
            target: result,
            key: convertedKey({ key, state }),
            value: stored,
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * A stable identity for a path.
 *
 * A number and a string stay distinct so a key `"0"` recorded as a canonical
 * index matches `[0]` from a parsed stop path.
 *
 * @returns Text that compares equal for the same segments.
 */
function pathIdentity(segments: readonly PathSegmentType[]): string {
    let identity = "";
    for (const segment of segments) {
        identity += `${typeof segment}:${String(segment)}\0`;
    }

    return identity;
}

/**
 * Converts `value` when deep conversion is still walking.
 *
 * @param path - The original path of `value`.
 * @param clones - Containers already converted during this call.
 */
function convertChild({
    value,
    state,
    path,
    clones,
}: {
    value: unknown;
    state: ConvertStateType;
    path: readonly PathSegmentType[];
    clones: WeakMap<object, object>;
}): unknown {
    if (!state.deep || isStopped({ state, path })) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return convertContainer({ source: value, state, path, clones });
    }

    return value;
}

/**
 * The path segment for an object key.
 *
 * Canonical integers become numbers so `a.0` and `a[0]` match a key `"0"`.
 */
function segmentForKey(key: string): PathSegmentType {
    return canonicalInteger(key) ?? key;
}

/**
 * The key written for `key`.
 *
 * @returns `key` when it is excluded, otherwise the converted key.
 */
function convertedKey({
    key,
    state,
}: {
    key: string;
    state: ConvertStateType;
}): string {
    if (isExcluded({ key, exclude: state.exclude })) return key;

    return convertCase({
        key,
        keyCase: state.keyCase,
        preserveConsecutiveUppercase: state.preserveConsecutiveUppercase,
    });
}

/**
 * Whether `key` matches an exclude pattern.
 *
 * A regular expression is copied without the global flag so `lastIndex` on
 * the caller's expression stays unchanged.
 */
function isExcluded({
    key,
    exclude,
}: {
    key: string;
    exclude: readonly (string | RegExp)[];
}): boolean {
    for (const pattern of exclude) {
        if (typeof pattern === "string") {
            if (pattern === key) return true;

            continue;
        }

        const flags = pattern.flags.replaceAll("g", "");
        if (new RegExp(pattern.source, flags).test(key)) return true;
    }

    return false;
}

/**
 * Converts one key to `keyCase`.
 *
 * @returns The converted key, including its leading `_` and `$` prefix.
 */
function convertCase({
    key,
    keyCase,
    preserveConsecutiveUppercase,
}: {
    key: string;
    keyCase: KeyCaseType;
    preserveConsecutiveUppercase: boolean;
}): string {
    const { prefix, rest } = splitPrefix(key);
    if (keyCase === "upper" || keyCase === "lower") {
        return prefix + applyCase({ text: rest, keyCase });
    }

    const words = splitCaseWords(rest);

    return prefix + joinWords({ words, keyCase, preserveConsecutiveUppercase });
}

/** Splits a leading run of `_` and `$` from the rest of a key. */
function splitPrefix(key: string): { prefix: string; rest: string } {
    let index = 0;
    while (index < key.length) {
        const character = key[index];
        if (character !== "_" && character !== "$") {
            break;
        }
        index += 1;
    }

    return { prefix: key.slice(0, index), rest: key.slice(index) };
}

/**
 * Uppercases or lowercases `text` without inserting separators.
 *
 * @param keyCase - `"upper"` or `"lower"`.
 */
function applyCase({
    text,
    keyCase,
}: {
    text: string;
    keyCase: "upper" | "lower";
}): string {
    return keyCase === "upper" ? text.toUpperCase() : text.toLowerCase();
}

/**
 * Splits key text into case words.
 *
 * A separator is dropped. A new word starts at a letter/digit boundary, at an
 * uppercase letter that follows a lowercase letter, and before the last
 * uppercase letter of a run when the next letter is lowercase (`HTTPServer`
 * becomes `HTTP` and `Server`).
 *
 * @returns Words in their original case. Empty when `text` has no word characters.
 */
function splitCaseWords(text: string): string[] {
    const words: string[] = [];
    let current = "";
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (isCaseSeparator(character)) {
            pushWord({ words, word: current });
            current = "";
            continue;
        }

        const previous = current[current.length - 1];
        if (
            previous !== undefined &&
            startsNewCaseWord({ previous, character, next: text[index + 1] })
        ) {
            pushWord({ words, word: current });
            current = character;
            continue;
        }
        current += character;
    }

    pushWord({ words, word: current });
    return words;
}

/**
 * Joins words in the requested case.
 *
 * @param keyCase - The target case. `upper` and `lower` are handled before this call.
 * @returns The joined key text, without the prefix.
 */
function joinWords({
    words,
    keyCase,
    preserveConsecutiveUppercase,
}: {
    words: readonly string[];
    keyCase: KeyCaseType;
    preserveConsecutiveUppercase: boolean;
}): string {
    if (
        keyCase === "snakeCase" ||
        keyCase === "kebabCase" ||
        keyCase === "constantCase"
    ) {
        const separator = keyCase === "kebabCase" ? "-" : "_";
        return words
            .map((word) =>
                keyCase === "constantCase"
                    ? word.toUpperCase()
                    : word.toLowerCase(),
            )
            .join(separator);
    }

    let joined = "";
    for (const [index, word] of words.entries()) {
        joined += formatWord({
            word,
            index,
            keyCase,
            preserveConsecutiveUppercase,
        });
    }

    return joined;
}

/**
 * Whether `character` separates case words.
 *
 * @returns `true` for `-`, `_`, `.`, or whitespace.
 */
function isCaseSeparator(character: string): boolean {
    return (
        character === "-" ||
        character === "_" ||
        character === "." ||
        /\s/u.test(character)
    );
}

/**
 * Appends a non-empty word.
 *
 * @param words - The collected words. It is mutated.
 */
function pushWord({ words, word }: { words: string[]; word: string }): void {
    if (word.length > 0) {
        words.push(word);
    }
}

/**
 * Whether `character` starts a word after `previous`.
 *
 * @param next - The character after `character`, when there is one.
 * @returns `true` when the current word should be closed first.
 */
function startsNewCaseWord({
    previous,
    character,
    next,
}: {
    previous: string;
    character: string;
    next: string | undefined;
}): boolean {
    const previousDigit = isAsciiDigit(previous);
    const characterDigit = isAsciiDigit(character);
    const previousLetter = isAsciiLetter(previous);
    const characterLetter = isAsciiLetter(character);
    if (
        (previousDigit && characterLetter) ||
        (previousLetter && characterDigit)
    ) {
        return true;
    }

    if (!isAsciiUpper(character)) return false;
    if (isAsciiLower(previous)) return true;

    return isAsciiUpper(previous) && next !== undefined && isAsciiLower(next);
}

/**
 * Formats one word for camel or pascal case.
 *
 * @param index - The word index. The first camel word is lowercase.
 * @param keyCase - `"camelCase"` or `"pascalCase"`.
 */
function formatWord({
    word,
    index,
    keyCase,
    preserveConsecutiveUppercase,
}: {
    word: string;
    index: number;
    keyCase: KeyCaseType;
    preserveConsecutiveUppercase: boolean;
}): string {
    if (preserveConsecutiveUppercase && isUpperRun(word)) return word;

    const lower = word.toLowerCase();
    const capitalize = keyCase === "pascalCase" || index > 0;
    if (!capitalize) return lower;

    return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/**
 * Whether `character` is `0` through `9`.
 *
 * @returns `true` for an ASCII digit.
 */
function isAsciiDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}

/**
 * Whether `character` is an ASCII letter.
 *
 * @returns `true` for `A` through `Z` or `a` through `z`.
 */
function isAsciiLetter(character: string): boolean {
    return isAsciiUpper(character) || isAsciiLower(character);
}

/**
 * Whether `character` is `A` through `Z`.
 *
 * @returns `true` for an ASCII uppercase letter.
 */
function isAsciiUpper(character: string): boolean {
    return character >= "A" && character <= "Z";
}

/**
 * Whether `character` is `a` through `z`.
 *
 * @returns `true` for an ASCII lowercase letter.
 */
function isAsciiLower(character: string): boolean {
    return character >= "a" && character <= "z";
}

/**
 * Whether `word` is a run of two or more ASCII uppercase letters.
 *
 * @returns `true` when every character is `A` through `Z` and there are at least two.
 */
function isUpperRun(word: string): boolean {
    if (word.length < 2) return false;

    for (const character of word) {
        if (!isAsciiUpper(character)) return false;
    }

    return true;
}
