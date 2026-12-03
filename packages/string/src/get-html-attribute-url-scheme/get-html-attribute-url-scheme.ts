import { formatExpectedError } from "@sgx4u/internal";

/** The last code unit a URL parser strips from the start: U+0020 SPACE. */
const lastStrippedLeadingCodeUnit = 0x20;

/**
 * Returns the lowercase scheme of an HTML attribute URL, the way a browser
 * reads it, or `undefined` when the URL has no scheme.
 *
 * Before looking for a scheme, a browser ignores leading C0 control
 * characters and spaces (`U+0000` through `U+0020`) and removes every tab,
 * line feed, and carriage return, so `"\u0000 java\tscript:alert(1)"` runs as
 * `javascript:`. This function does the same. Trailing characters are not
 * read, because they cannot change the scheme. The scheme is an ASCII
 * letter followed by ASCII letters, digits, `+`, `-`, or `.`, and it ends at
 * the first `:`. A `/`, `?`, `#`, or any other character before that `:`
 * means the URL is relative, so `"a/b:c"` and `"./a:b"` have no scheme. The
 * rest of the URL is not validated.
 *
 * `value` is the attribute value as a parser returns it. Character
 * references such as `&#x09;` are already decoded, so they are not decoded
 * here; a literal `"&#x09;"` is not a tab. The work stops at the first
 * character that ends the scheme, and the input is not changed.
 *
 * `undefined` means the URL is relative, which an allowlist usually accepts.
 * A non-string therefore throws instead of returning `undefined`, so it
 * cannot pass as a relative URL.
 *
 * @param value - The attribute value, for example from `href`, `src`, or one `srcset` candidate.
 * @returns The scheme in lowercase without the colon, or `undefined` for a relative URL.
 * @throws {@link TypeError} When `value` is not a string.
 * @example
 * getHTMLAttributeURLScheme(" JAVA\tSCRIPT:alert(1)"); // "javascript"
 * getHTMLAttributeURLScheme("/path:with-colon"); // undefined
 */
export function getHTMLAttributeURLScheme(value: string): string | undefined {
    if (typeof value !== "string") {
        throw new TypeError(
            formatExpectedError(
                "getHTMLAttributeURLScheme",
                "value",
                "a string",
                value,
            ),
        );
    }

    let index = 0;
    while (
        index < value.length &&
        value.charCodeAt(index) <= lastStrippedLeadingCodeUnit
    ) {
        index += 1;
    }

    let schemeStart = -1;
    for (; index < value.length; index += 1) {
        const character = value[index] as string;
        if (isTabOrLineBreak(character)) continue;
        if (character === ":") {
            return schemeStart === -1
                ? undefined
                : readScheme(value.slice(schemeStart, index));
        }

        const isFirst = schemeStart === -1;
        if (!isSchemeCharacter({ character, isFirst })) return undefined;
        if (isFirst) schemeStart = index;
    }

    return undefined;
}

/** Whether a URL parser drops the character wherever it appears. */
function isTabOrLineBreak(character: string): boolean {
    return character === "\t" || character === "\n" || character === "\r";
}

/** Drops the tabs and line breaks inside the scheme and lowercases it. */
function readScheme(rawScheme: string): string {
    return rawScheme.replace(/[\t\n\r]/g, "").toLowerCase();
}

/**
 * Whether the character may be part of a scheme at this position.
 *
 * Only ASCII counts. A pattern with the `i` flag could match `U+212A`
 * (Kelvin sign) as `k`, which a URL parser does not.
 */
function isSchemeCharacter({
    character,
    isFirst,
}: {
    character: string;
    isFirst: boolean;
}): boolean {
    const isLetter =
        (character >= "a" && character <= "z") ||
        (character >= "A" && character <= "Z");
    if (isLetter) return true;
    if (isFirst) return false;

    return (
        (character >= "0" && character <= "9") ||
        character === "+" ||
        character === "-" ||
        character === "."
    );
}
