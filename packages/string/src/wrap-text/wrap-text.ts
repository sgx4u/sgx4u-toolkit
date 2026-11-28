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
            }),
            breakLongWords: readBoolean({
                name: "breakLongWords",
                value: record.breakLongWords,
                fallback: true,
            }),
            newline:
                readOptionalString({
                    name: "newline",
                    value: record.newline,
                }) ?? "\n",
            indent:
                readOptionalString({ name: "indent", value: record.indent }) ??
                "",
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const width = resolved.options.maximumWidth;
    const indentWidth = measureDisplayWidth({
        value: resolved.options.indent,
        countAnsiEscapeCodes: false,
    });
    const budget = Math.max(1, width - indentWidth);
    const lines: string[] = [];
    for (const paragraph of resolved.record.value.split(/\r\n|\n|\r/u)) {
        let current = "";
        for (const word of paragraph.split(/(\s+)/u)) {
            if (word.length === 0) {
                continue;
            }

            const candidate = current + word;
            if (
                measureDisplayWidth({
                    value: candidate,
                    countAnsiEscapeCodes: false,
                }) <= budget ||
                current.length === 0
            ) {
                if (
                    measureDisplayWidth({
                        value: word,
                        countAnsiEscapeCodes: false,
                    }) > budget &&
                    resolved.options.breakLongWords &&
                    !/^\s+$/u.test(word)
                ) {
                    if (current.trim().length > 0) {
                        lines.push(current.trimEnd());
                    }

                    let piece = "";
                    for (const grapheme of splitIntoUnits({
                        value: word,
                        unit: "grapheme",
                    })) {
                        const next = piece + grapheme;
                        if (
                            piece.length > 0 &&
                            measureDisplayWidth({
                                value: next,
                                countAnsiEscapeCodes: false,
                            }) > budget
                        ) {
                            lines.push(piece);
                            piece = grapheme;
                        } else {
                            piece = next;
                        }
                    }
                    current = piece;
                } else {
                    current = candidate;
                }
            } else {
                lines.push(current.trimEnd());
                current = word.trimStart();
            }
        }

        lines.push(current.trimEnd());
    }

    return lines
        .map((line) => resolved.options.indent + line)
        .join(resolved.options.newline);
}
