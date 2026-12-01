import { readInteger, readOptionalString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { IndentOptionsType } from "./indent.type.js";

/**
 * Prefixes every non-empty line with `character` repeated `count` times.
 *
 * Empty lines stay empty. The input is not changed.
 *
 * @returns The indented string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `count` is negative or not an integer.
 */
export function indent(options: IndentOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            count: readInteger({
                name: "count",
                value: record.count,
                minimum: 0,
                maximum: undefined,
                fallback: 1,
                functionName: "indent",
            }),
            character:
                readOptionalString({
                    name: "character",
                    value: record.character,
                    functionName: "indent",
                }) ?? " ",
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const prefix = resolved.options.character.repeat(resolved.options.count);

    return resolved.record.value
        .split("\n")
        .map((line) => (line.length === 0 ? line : prefix + line))
        .join("\n");
}
