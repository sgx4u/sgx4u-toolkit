import { formatExpectedError } from "@sgx4u/internal";
import {
    findPlaceholderAt,
    indexPlaceholders,
} from "../utils/placeholder-index.util.js";
import { readVault } from "../utils/vault.util.js";
import type { RestoreArgumentsType } from "./restore.type.js";

/**
 * Replaces every placeholder the vault knows with its original value.
 *
 * Unknown placeholders stay. The text is scanned once, so a restored value
 * that looks like a placeholder is not replaced again, and nothing in the
 * text or the vault is read as a pattern.
 *
 * @throws {@link TypeError} When the argument is not an object, `text` is not a string, or `vault` is not a vault.
 * @example
 * const { text, vault } = redact({ text: "Mail jane@example.com" });
 * restore({ text, vault }); // "Mail jane@example.com"
 */
export function restore(argumentsObject: RestoreArgumentsType): string {
    if (typeof argumentsObject !== "object" || argumentsObject === null) {
        throw new TypeError(
            formatExpectedError(
                "restore",
                "argumentsObject",
                "an object",
                argumentsObject,
            ),
        );
    }
    const { text } = argumentsObject;
    if (typeof text !== "string") {
        throw new TypeError(
            formatExpectedError("restore", "text", "a string", text),
        );
    }

    const originalValues = readVault(
        argumentsObject.vault,
        "restore",
    ).originalValuesByPlaceholder;
    const index = indexPlaceholders(Object.keys(originalValues));

    let output = "";
    let cursor = 0;
    for (let position = 0; position < text.length; position += 1) {
        const placeholder = findPlaceholderAt({ index, text, position });
        if (placeholder === undefined) continue;

        output +=
            text.slice(cursor, position) +
            (originalValues[placeholder] as string);
        position += placeholder.length - 1;
        cursor = position + 1;
    }

    return output + text.slice(cursor);
}
