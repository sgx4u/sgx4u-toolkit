import {
    readBoolean,
    readInteger,
    readOptionalString,
} from "../utils/assertions.util.js";
import { measureDisplayWidth } from "../utils/display-width.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { WrapTextOptionsType } from "./wrap-text.type.js";

/**
 * Wraps `value` onto lines of at most `maximumWidth` display columns.
 *
 * Breaks happen on whitespace. A grapheme wider than `maximumWidth` sits
 * on its own line. `indent` is prefixed to every line. The input is not changed.
 *
 * @returns The wrapped string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumWidth` is less than 1.
 */
export function wrapText(options: WrapTextOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            maximumWidth: readInteger({
                name: "maximumWidth",
                value: record.maximumWidth,
                minimum: 1,
                maximum: undefined,
                functionName: "wrapText",
            }),
            breakLongWords: readBoolean({
                name: "breakLongWords",
                value: record.breakLongWords,
                fallback: true,
                functionName: "wrapText",
            }),
            newline:
                readOptionalString({
                    name: "newline",
                    value: record.newline,
                    functionName: "wrapText",
                }) ?? "\n",
            indent:
                readOptionalString({
                    name: "indent",
                    value: record.indent,
                    functionName: "wrapText",
                }) ?? "",
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const indentWidth = measureColumns(resolved.options.indent);
    const budget = Math.max(1, resolved.options.maximumWidth - indentWidth);

    const lines = resolved.record.value
        .split(/\r\n|\n|\r/u)
        .flatMap((paragraph) =>
            wrapParagraph({
                paragraph,
                budget,
                breakLongWords: resolved.options.breakLongWords,
            }),
        );

    return lines
        .map((line) => resolved.options.indent + line)
        .join(resolved.options.newline);
}

/** Wraps one paragraph, keeping the whitespace between words that fit. */
function wrapParagraph({
    paragraph,
    budget,
    breakLongWords,
}: {
    paragraph: string;
    budget: number;
    breakLongWords: boolean;
}): string[] {
    const lines: string[] = [];
    let current = "";

    for (const word of paragraph.split(/(\s+)/u)) {
        if (word.length === 0) continue;

        let piece = word;
        if (current.length > 0 && measureColumns(current + piece) > budget) {
            if (current.trim().length > 0) lines.push(current.trimEnd());
            current = "";
            piece = piece.trimStart();
            if (piece.length === 0) continue;
        }

        const mustBreakWord =
            measureColumns(piece) > budget &&
            breakLongWords &&
            !/^\s+$/u.test(piece);

        if (!mustBreakWord) {
            current += piece;
            continue;
        }

        const pieces = breakWordIntoPieces({ word: piece, budget });
        current = pieces.pop() as string;
        lines.push(...pieces);
    }

    lines.push(current.trimEnd());

    return lines;
}

/** Splits `word` between graphemes so that each piece fits in `budget`. */
function breakWordIntoPieces({
    word,
    budget,
}: {
    word: string;
    budget: number;
}): string[] {
    const pieces: string[] = [];
    let piece = "";

    for (const grapheme of splitIntoUnits({ value: word, unit: "grapheme" })) {
        const next = piece + grapheme;

        if (piece.length > 0 && measureColumns(next) > budget) {
            pieces.push(piece);
            piece = grapheme;
        } else {
            piece = next;
        }
    }

    pieces.push(piece);

    return pieces;
}

function measureColumns(value: string): number {
    return measureDisplayWidth({ value, countAnsiEscapeCodes: false });
}
