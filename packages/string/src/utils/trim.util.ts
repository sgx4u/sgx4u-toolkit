import { readOptionalString } from "./assertions.util.js";
import { readStringCall } from "./read-call.util.js";
import { splitIntoUnits } from "./units.util.js";

/** A trim call after the options have been checked. */
export type TrimCallType = {
    value: string;
    /** Graphemes to remove, or `undefined` for Unicode whitespace. */
    characters: string | undefined;
};

/**
 * Reads a trim call.
 *
 * @returns The call, or `undefined` when the text is not a string.
 * @throws {@link TypeError} When `characters` is present and is not a string.
 */
export function readTrimCall({
    valueOrOptions,
    functionName,
}: {
    valueOrOptions: unknown;
    functionName: string;
}): TrimCallType | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            characters: readOptionalString({
                name: "characters",
                value: record.characters,
                functionName,
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return {
        value: resolved.value,
        characters: resolved.options.characters,
    };
}

/**
 * Trims matching graphemes from the chosen ends.
 *
 * @param characters - Graphemes to remove, or `undefined` for whitespace.
 * @param trimAtStart - Trim the start.
 * @param trimAtEnd - Trim the end.
 */
export function trimUnits({
    value,
    characters,
    trimAtStart,
    trimAtEnd,
}: {
    value: string;
    characters: string | undefined;
    trimAtStart: boolean;
    trimAtEnd: boolean;
}): string {
    const graphemes = splitIntoUnits({ value, unit: "grapheme" });
    const charactersToTrim =
        characters === undefined
            ? undefined
            : new Set(splitIntoUnits({ value: characters, unit: "grapheme" }));
    let start = 0;
    let end = graphemes.length;
    if (trimAtStart) {
        while (
            start < end &&
            isTrimGrapheme({
                grapheme: graphemes[start] as string,
                charactersToTrim,
            })
        ) {
            start += 1;
        }
    }

    if (trimAtEnd) {
        while (
            end > start &&
            isTrimGrapheme({
                grapheme: graphemes[end - 1] as string,
                charactersToTrim,
            })
        ) {
            end -= 1;
        }
    }

    return graphemes.slice(start, end).join("");
}

/**
 * Whether `grapheme` should be trimmed.
 *
 * @param charactersToTrim - Graphemes to remove, or `undefined` for whitespace.
 */
function isTrimGrapheme({
    grapheme,
    charactersToTrim,
}: {
    grapheme: string;
    charactersToTrim: ReadonlySet<string> | undefined;
}): boolean {
    if (charactersToTrim === undefined) {
        return /^\p{White_Space}+$/u.test(grapheme);
    }

    return charactersToTrim.has(grapheme);
}
