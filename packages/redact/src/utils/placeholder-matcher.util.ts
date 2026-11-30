import { escapeRegExp } from "@sgx4u/string";

/**
 * A global expression for every placeholder, longest first so a longer
 * placeholder that starts with a shorter one wins. Each placeholder is
 * escaped, so nothing in the vault is read as a pattern. `undefined` when
 * there are no placeholders.
 */
export function createPlaceholderMatcher(
    placeholders: readonly string[],
): RegExp | undefined {
    if (placeholders.length === 0) return undefined;

    const alternatives = [...placeholders]
        .sort((first, second) => second.length - first.length)
        .map((placeholder) => escapeRegExp(placeholder) as string);
    return new RegExp(alternatives.join("|"), "g");
}
