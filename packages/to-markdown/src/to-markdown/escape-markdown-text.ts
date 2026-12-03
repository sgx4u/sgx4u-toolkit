/*
 * Context-aware escaping for text that came from HTML text nodes.
 *
 * `escapeMarkdown` in `@sgx4u/string` escapes every ASCII punctuation
 * character. That is always safe but turns `snake_case` into
 * `snake\_case` and `(note)` into `\(note\)`, which is noise in a prompt.
 * Here a character is escaped only where it could start Markdown syntax
 * in its position. The rules follow CommonMark 0.31 and GitHub Flavored
 * Markdown.
 */

const characterReferencePattern =
    /&(?:#[0-9]{1,7}|#[xX][0-9A-Fa-f]{1,6}|[A-Za-z][A-Za-z0-9]{1,31});/y;

/** Characters that may need an escape somewhere inside a line. */
const inlineSyntaxPattern = /[\\`*_~[\]<&]/g;

/**
 * Escapes characters in one text node that could become Markdown syntax.
 *
 * Whitespace must already be collapsed. A character next to the edge of
 * the text is treated as if it touched other text, because the neighbour
 * may be markup such as `**`, so the escape stays on the safe side there.
 */
export function escapeMarkdownText(text: string): string {
    return text.replace(
        inlineSyntaxPattern,
        (character: string, offset: number) => {
            const previous = text[offset - 1];
            const next = text[offset + 1];

            return shouldEscapeCharacter(
                character,
                previous,
                next,
                text,
                offset,
            )
                ? `\\${character}`
                : character;
        },
    );
}

/**
 * Escapes the start of one finished line so it stays paragraph text.
 *
 * Markup this package emits never begins with a digit or with `#`, `>`,
 * `+`, `-`, `=`, `|`, `:`, or a lone `*` followed by a space, so only text
 * can match here.
 */
export function escapeLineStart(line: string): string {
    if (blockStartPattern.test(line)) {
        return `\\${line}`;
    }

    return line.replace(orderedListStartPattern, "$1\\$2");
}

function shouldEscapeCharacter(
    character: string,
    previous: string | undefined,
    next: string | undefined,
    text: string,
    offset: number,
): boolean {
    switch (character) {
        case "\\":
            // A backslash only escapes the ASCII punctuation after it. At the
            // end of the text, or before whitespace that is trimmed later,
            // the next character may be markup such as `]`.
            return (
                next === undefined ||
                isAsciiPunctuation(next) ||
                isWhitespace(next)
            );
        case "*":
        case "~":
            // A delimiter with whitespace on both sides cannot open or close.
            return !(isWhitespace(previous) && isWhitespace(next));
        case "_":
            // `_` also cannot open or close inside a word.
            return !(
                (isWordCharacter(previous) && isWordCharacter(next)) ||
                (isWhitespace(previous) && isWhitespace(next))
            );
        case "<":
            // Only `<` before a letter, `/`, `!`, or `?` can start HTML or an autolink.
            return next !== undefined && /[A-Za-z/!?]/.test(next);
        case "&":
            characterReferencePattern.lastIndex = offset;
            return characterReferencePattern.test(text);
        default:
            // Backticks start code spans, and brackets start links and
            // reference definitions wherever they are.
            return true;
    }
}

function isAsciiPunctuation(character: string): boolean {
    return /[!-/:-@[-`{-~]/.test(character);
}

function isWhitespace(character: string | undefined): boolean {
    return character !== undefined && /\s/u.test(character);
}

/**
 * A line that would start a heading, quote, list item, thematic break,
 * setext underline, or GFM table delimiter row.
 *
 * A line of dashes is a setext underline whatever its length, so `--` after
 * a hard line break would turn the paragraph into a heading, and `- --` in
 * a list item would read as a thematic break.
 */
const blockStartPattern =
    /^(?:#{1,6}(?:[ \t]|$)|>|[+*](?:[ \t]|$)|-+[ \t]*$|-[ \t]|=+[ \t]*$|([-*_])(?:[ \t]*\1){2,}[ \t]*$|(?=[^|]*\|)(?=[^-]*-)[|: \t-]+$)/;

const orderedListStartPattern = /^(\d{1,9})([.)])(?=[ \t]|$)/;

function isWordCharacter(character: string | undefined): boolean {
    return character !== undefined && /[\p{L}\p{N}]/u.test(character);
}
