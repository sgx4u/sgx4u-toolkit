/**
 * The gitleaks end-of-secret check: a quote, backtick, whitespace,
 * semicolon, an escaped `\n` or `\r`, or the end of the text. gitleaks
 * matches it as a group; here it is a lookahead so the character stays out
 * of the match.
 */
export const secretTerminator: string = String.raw`(?=[\x60'"\s;]|\\[nr]|$)`;
