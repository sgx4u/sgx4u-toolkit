import { describeValue } from "../utils/describe-value.util.js";
import { createPlaceholderMatcher } from "../utils/placeholder-matcher.util.js";
import { readVault } from "../utils/vault.util.js";
import type { RestoreArgumentsType } from "./restore.type.js";

/**
 * Replaces every placeholder the vault knows with its original value.
 *
 * Unknown placeholders stay. The text is scanned once, so a restored value
 * that looks like a placeholder is not replaced again, and nothing in the
 * text or the vault is read as a pattern.
 *
 * @throws {@link TypeError} When `text` is not a string or `vault` is not a vault.
 * @example
 * const { text, vault } = redact({ text: "Mail jane@example.com" });
 * restore({ text, vault }); // "Mail jane@example.com"
 */
export function restore(argumentsObject: RestoreArgumentsType): string {
    const { text } = argumentsObject;
    if (typeof text !== "string") {
        throw new TypeError(
            `text must be a string. Received ${describeValue(text)}.`,
        );
    }

    const originalValues = readVault(
        argumentsObject.vault,
    ).originalValuesByPlaceholder;
    const matcher = createPlaceholderMatcher(Object.keys(originalValues));
    if (matcher === undefined) return text;

    return text.replace(
        matcher,
        (placeholder) => originalValues[placeholder] as string,
    );
}
