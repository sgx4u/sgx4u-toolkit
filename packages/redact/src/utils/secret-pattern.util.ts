/**
 * Where a secret may start: at a word boundary, as in gitleaks, or right
 * after an escaped `\n`, `\r`, or `\t`. JSON and log lines write a
 * newline as a backslash and an `n`, and the `n` is a word character, so
 * `\b` alone missed a key at the start of a JSON string's second line.
 */
export const secretStart: string = String.raw`(?:(?<=\\[nrt])|\b)`;

/**
 * Where a secret ends: the next character cannot continue it.
 *
 * gitleaks ends these rules only at a quote, backtick, whitespace,
 * semicolon, escaped `\n` or `\r`, or the end of the text, which missed a
 * key followed by `&` in a URL query, by `)`, `,`, `.`, or `<`. A redactor
 * should rather over-match than leak, so any character outside letters,
 * digits, `_`, and `-` ends the secret. A key that runs on into a longer
 * token is still not matched. It is a lookahead, so the character stays
 * out of the match.
 */
export const secretEnd: string = String.raw`(?![\w-])`;
