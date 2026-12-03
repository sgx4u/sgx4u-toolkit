import { unescapeHTMLText } from "../utils/html-entity-codec.util.js";
import type { HTMLAttributeType, HTMLTokenType } from "./tokenize-html.type.js";

export type { HTMLAttributeType, HTMLTokenType } from "./tokenize-html.type.js";

/** How the content of an element is read until its end tag. */
type ContentModelType = "rcdata" | "rawtext" | "script" | "plaintext";

/** A markup token, or `undefined` for markup the tokenizer drops, and the index just after it. */
type MarkupType = {
    token: HTMLTokenType | undefined;
    end: number;
};

/** Script data states that change how `<` and `-` are read. */
const scriptState = {
    data: 0,
    escaped: 1,
    escapedDash: 2,
    escapedDashDash: 3,
    doubleEscaped: 4,
    doubleEscapedDash: 5,
    doubleEscapedDashDash: 6,
} as const;

const lessThanSign = 0x3c;
const greaterThanSign = 0x3e;
const solidus = 0x2f;
const exclamationMark = 0x21;
const questionMark = 0x3f;
const equalsSign = 0x3d;
const quotationMark = 0x22;
const apostrophe = 0x27;
const hyphenMinus = 0x2d;

let contentModels: ReadonlyMap<string, ContentModelType> | undefined;

/**
 * Splits HTML into tokens by the WHATWG tokenizer states.
 *
 * One left-to-right pass with no backtracking, so the time is linear in
 * the input length. Text and attribute values come back with character
 * references decoded. After a `title` or `textarea` start tag the content
 * is RCDATA; after `style`, `xmp`, `iframe`, `noembed`, `noframes`, or
 * `noscript` it is RAWTEXT (scripting is treated as enabled); after
 * `script` it is script data; and after `plaintext` the rest of the input
 * is text. Markup the specification drops, such as `</>` or a tag cut off
 * by the end of the input, produces no token. Input stream preprocessing
 * is not applied, so `\r\n` stays in text. A non-string returns
 * `undefined`. Any string is accepted.
 *
 * @param value - The HTML source.
 * @returns A generator that reads the input lazily, one token per step.
 * @example
 * [...tokenizeHTML('<a href="?a&amp;b">x</a>')].map((token) => token.type);
 * // ["start-tag", "text", "end-tag"]
 */
export function tokenizeHTML(
    value: string,
): Generator<HTMLTokenType, void, undefined>;
/** @returns The token generator, or `undefined` when `value` is not a string. */
export function tokenizeHTML(
    value: unknown,
): Generator<HTMLTokenType, void, undefined> | undefined;
/** @returns The token generator, or `undefined` when `value` is not a string. */
export function tokenizeHTML(
    value: unknown,
): Generator<HTMLTokenType, void, undefined> | undefined {
    if (typeof value !== "string") return undefined;

    return scanTokens(value);
}

/**
 * The tokenizer loop over the data state.
 *
 * `textStart` marks where the pending text run began. A `<` that does not
 * open markup stays inside the run, so adjacent text becomes one token.
 */
function* scanTokens(html: string): Generator<HTMLTokenType, void, undefined> {
    let textStart = 0;
    let index = 0;

    for (;;) {
        const lessThan = html.indexOf("<", index);
        if (lessThan === -1) break;

        const markup = readMarkup({ html, start: lessThan });
        if (markup === undefined) {
            index = lessThan + 1;
            continue;
        }

        if (lessThan > textStart) {
            yield createDataText({ html, start: textStart, end: lessThan });
        }
        index = markup.end;
        textStart = markup.end;
        if (markup.token === undefined) continue;

        // Read the name before yielding, because the caller owns the token
        // object and may change it before the generator resumes.
        const { token } = markup;
        const startTagName = token.type === "start-tag" ? token.name : "";
        const contentModel = readContentModel(startTagName);
        yield token;
        if (contentModel === undefined) continue;

        const contentEnd = findContentEnd({
            html,
            start: index,
            name: startTagName,
            contentModel,
        });
        if (contentEnd > index) {
            yield createRawText({
                html,
                start: index,
                end: contentEnd,
                isDecoded: contentModel === "rcdata",
            });
        }
        index = contentEnd;
        textStart = contentEnd;
    }

    if (html.length > textStart) {
        yield createDataText({ html, start: textStart, end: html.length });
    }
}

/**
 * Reads the markup that starts with the `<` at `start` (the tag open state).
 *
 * @returns The markup, or `undefined` when the `<` is text.
 */
function readMarkup({
    html,
    start,
}: {
    html: string;
    start: number;
}): MarkupType | undefined {
    const next = html.charCodeAt(start + 1);
    if (isASCIIAlpha(next)) return readTag({ html, start, isEndTag: false });
    if (next === exclamationMark) return readMarkupDeclaration({ html, start });
    if (next === questionMark) {
        return readBogusComment({ html, start, dataStart: start + 1 });
    }
    if (next !== solidus) return undefined;

    const afterSolidus = html.charCodeAt(start + 2);
    if (isASCIIAlpha(afterSolidus)) {
        return readTag({ html, start, isEndTag: true });
    }
    if (afterSolidus === greaterThanSign) {
        return { token: undefined, end: start + 3 };
    }
    if (Number.isNaN(afterSolidus)) return undefined;

    return readBogusComment({ html, start, dataStart: start + 2 });
}

/** A text token from the data state, with character references decoded. */
function createDataText({
    html,
    start,
    end,
}: {
    html: string;
    start: number;
    end: number;
}): HTMLTokenType {
    const text = decodeText({
        text: html.slice(start, end),
        isAttributeValue: false,
    });

    return { type: "text", text, start, end };
}

/**
 * The content model a start tag switches the tokenizer to.
 *
 * @returns `undefined` for an element whose content is ordinary data.
 */
function readContentModel(name: string): ContentModelType | undefined {
    contentModels ??= new Map<string, ContentModelType>([
        ["title", "rcdata"],
        ["textarea", "rcdata"],
        ["style", "rawtext"],
        ["xmp", "rawtext"],
        ["iframe", "rawtext"],
        ["noembed", "rawtext"],
        ["noframes", "rawtext"],
        ["noscript", "rawtext"],
        ["script", "script"],
        ["plaintext", "plaintext"],
    ]);

    return contentModels.get(name);
}

/**
 * Index of the `<` that starts the element's appropriate end tag.
 *
 * @param start - Index just after the start tag.
 * @returns The end of the input when no end tag closes the content.
 */
function findContentEnd({
    html,
    start,
    name,
    contentModel,
}: {
    html: string;
    start: number;
    name: string;
    contentModel: ContentModelType;
}): number {
    if (contentModel === "plaintext") return html.length;
    if (contentModel === "script") return findScriptDataEnd({ html, start });

    for (let index = start; ; index += 2) {
        index = html.indexOf("</", index);
        if (index === -1) return html.length;
        if (isAppropriateEndTag({ html, start: index, name })) return index;
    }
}

/**
 * A text token from RCDATA, RAWTEXT, script data, or PLAINTEXT.
 *
 * U+0000 becomes U+FFFD in these states.
 *
 * @param isDecoded - Whether character references are decoded, which only RCDATA does.
 */
function createRawText({
    html,
    start,
    end,
    isDecoded,
}: {
    html: string;
    start: number;
    end: number;
    isDecoded: boolean;
}): HTMLTokenType {
    const raw = replaceNull(html.slice(start, end));
    const text = isDecoded
        ? decodeText({ text: raw, isAttributeValue: false })
        : raw;

    return { type: "text", text, start, end };
}

function isASCIIAlpha(code: number): boolean {
    const lowercase = code | 0x20;
    return lowercase >= 0x61 && lowercase <= 0x7a;
}

/**
 * Reads a start or end tag from the tag name state through the attribute
 * states to its `>`.
 *
 * The first attribute with a name wins and later duplicates are dropped.
 * End tag attributes are read and discarded.
 *
 * @param start - Index of the `<`. The tag name starts after `<` or `</`.
 * @returns The tag, or a dropped result when the input ends inside it.
 */
function readTag({
    html,
    start,
    isEndTag,
}: {
    html: string;
    start: number;
    isEndTag: boolean;
}): MarkupType {
    const dropped: MarkupType = { token: undefined, end: html.length };

    let index = start + (isEndTag ? 2 : 1);
    const nameStart = index;
    while (index < html.length && !isTagNameEnd(html.charCodeAt(index))) {
        index += 1;
    }
    if (index >= html.length) return dropped;
    const name = normalizeName(html.slice(nameStart, index));

    const attributes: HTMLAttributeType[] = [];
    const attributeNames = new Set<string>();
    for (;;) {
        index = skipWhitespace({ html, start: index });
        if (index >= html.length) return dropped;

        const code = html.charCodeAt(index);
        if (code === greaterThanSign) {
            return {
                token: createTagToken({
                    name,
                    attributes,
                    selfClosing: false,
                    isEndTag,
                    start,
                    end: index + 1,
                }),
                end: index + 1,
            };
        }

        if (code === solidus) {
            index += 1;
            if (index >= html.length) return dropped;
            if (html.charCodeAt(index) !== greaterThanSign) continue;

            return {
                token: createTagToken({
                    name,
                    attributes,
                    selfClosing: true,
                    isEndTag,
                    start,
                    end: index + 1,
                }),
                end: index + 1,
            };
        }

        // The first character always belongs to the name, even `=`.
        const attributeNameStart = index;
        index += 1;
        while (
            index < html.length &&
            !isAttributeNameEnd(html.charCodeAt(index))
        ) {
            index += 1;
        }
        const attributeName = normalizeName(
            html.slice(attributeNameStart, index),
        );

        index = skipWhitespace({ html, start: index });
        let valueStart = index;
        let valueEnd = index;
        if (html.charCodeAt(index) === equalsSign) {
            index = skipWhitespace({ html, start: index + 1 });
            if (index >= html.length) return dropped;

            const valueCode = html.charCodeAt(index);
            if (valueCode === quotationMark || valueCode === apostrophe) {
                const closingQuote = html.indexOf(
                    html.charAt(index),
                    index + 1,
                );
                if (closingQuote === -1) return dropped;

                valueStart = index + 1;
                valueEnd = closingQuote;
                index = closingQuote + 1;
            } else if (valueCode !== greaterThanSign) {
                valueStart = index;
                while (
                    index < html.length &&
                    !isWhitespace(html.charCodeAt(index)) &&
                    html.charCodeAt(index) !== greaterThanSign
                ) {
                    index += 1;
                }
                if (index >= html.length) return dropped;
                valueEnd = index;
            }
        }

        if (attributeNames.has(attributeName)) continue;
        attributeNames.add(attributeName);
        attributes.push({
            name: attributeName,
            value: decodeText({
                text: html.slice(valueStart, valueEnd),
                isAttributeValue: true,
            }),
        });
    }
}

/**
 * Reads markup that starts with `<!` (the markup declaration open state).
 *
 * `<!--` opens a comment and `<!DOCTYPE` (any case) a doctype. Anything
 * else, including `<![CDATA[` outside foreign content, is a bogus comment.
 */
function readMarkupDeclaration({
    html,
    start,
}: {
    html: string;
    start: number;
}): MarkupType {
    const bodyStart = start + 2;
    if (html.startsWith("--", bodyStart)) return readComment({ html, start });
    if (!matchesLowercaseWord({ html, start: bodyStart, word: "doctype" })) {
        return readBogusComment({ html, start, dataStart: bodyStart });
    }

    // Every doctype state ends the token at the first `>`, or at the end
    // of the input, so the identifiers do not need their own states.
    const greaterThan = html.indexOf(">", bodyStart);
    const end = greaterThan === -1 ? html.length : greaterThan + 1;

    return { token: { type: "doctype", start, end }, end };
}

/**
 * Reads a bogus comment, whose data runs to the next `>` or the end of the input.
 *
 * @param start - Index of the `<`.
 * @param dataStart - Index of the first data character.
 */
function readBogusComment({
    html,
    start,
    dataStart,
}: {
    html: string;
    start: number;
    dataStart: number;
}): MarkupType {
    const greaterThan = html.indexOf(">", dataStart);
    if (greaterThan === -1) {
        return createComment({
            html,
            start,
            dataStart,
            dataEnd: html.length,
            end: html.length,
        });
    }

    return createComment({
        html,
        start,
        dataStart,
        dataEnd: greaterThan,
        end: greaterThan + 1,
    });
}

/**
 * Decodes character references with the HTML5 named-character table.
 *
 * @param isAttributeValue - Keeps a legacy name without `;` as text when
 * `=` or an ASCII letter or digit follows it. Also replaces U+0000.
 */
function decodeText({
    text,
    isAttributeValue,
}: {
    text: string;
    isAttributeValue: boolean;
}): string {
    const value = isAttributeValue ? replaceNull(text) : text;
    if (!value.includes("&")) return value;

    return unescapeHTMLText({ value, level: "html5", isAttributeValue });
}

/**
 * Index of the `</script` that ends script data.
 *
 * Follows the escaped and double escaped states. After `<!--`, a
 * `</script>` still ends the element, but a `<script>` enters the double
 * escaped state, where `</script>` only returns to the escaped state.
 * `-->` returns to plain script data from either.
 *
 * @param start - Index just after the `script` start tag.
 */
function findScriptDataEnd({
    html,
    start,
}: {
    html: string;
    start: number;
}): number {
    let state: number = scriptState.data;
    let index = start;
    while (index < html.length) {
        const code = html.charCodeAt(index);

        if (state === scriptState.data) {
            if (code === lessThanSign) {
                if (
                    isAppropriateEndTag({ html, start: index, name: "script" })
                ) {
                    return index;
                }
                if (html.startsWith("!--", index + 1)) {
                    state = scriptState.escapedDashDash;
                    index += 4;
                    continue;
                }
            }
            index += 1;
            continue;
        }

        if (state <= scriptState.escapedDashDash) {
            if (code === lessThanSign) {
                if (
                    isAppropriateEndTag({ html, start: index, name: "script" })
                ) {
                    return index;
                }
                const next = readEscapedLessThan({ html, start: index });
                state = next.state;
                index = next.index;
                continue;
            }
            state = nextDashState({
                code,
                state,
                plainState: scriptState.escaped,
            });
            index += 1;
            continue;
        }

        if (code === lessThanSign) {
            const next = readDoubleEscapedLessThan({ html, start: index });
            state = next.state;
            index = next.index;
            continue;
        }
        state = nextDashState({
            code,
            state,
            plainState: scriptState.doubleEscaped,
        });
        index += 1;
    }

    return html.length;
}

/**
 * Whether an appropriate end tag for `name` starts at `start`.
 *
 * That is `</`, the name in any ASCII case, then whitespace, `/`, or `>`.
 * A name that runs on, such as `</titles>`, does not match.
 */
function isAppropriateEndTag({
    html,
    start,
    name,
}: {
    html: string;
    start: number;
    name: string;
}): boolean {
    return (
        html.charCodeAt(start + 1) === solidus &&
        matchesLowercaseWord({ html, start: start + 2, word: name }) &&
        isTagNameEnd(html.charCodeAt(start + 2 + name.length))
    );
}

function replaceNull(text: string): string {
    return text.replaceAll("\0", "\uFFFD");
}

/** Whitespace, `/`, or `>`, which end a tag name. */
function isTagNameEnd(code: number): boolean {
    return isWhitespace(code) || code === solidus || code === greaterThanSign;
}

/** Lowercases ASCII letters and replaces U+0000 with U+FFFD, as tag and attribute names require. */
function normalizeName(name: string): string {
    return replaceNull(name).replace(/[A-Z]/gu, (letter) =>
        letter.toLowerCase(),
    );
}

/** Index of the first character at or after `start` that is not HTML whitespace. */
function skipWhitespace({
    html,
    start,
}: {
    html: string;
    start: number;
}): number {
    let index = start;
    while (index < html.length && isWhitespace(html.charCodeAt(index))) {
        index += 1;
    }

    return index;
}

/**
 * Builds a start or end tag token.
 *
 * @param isEndTag - Drops the attributes and the self-closing flag.
 */
function createTagToken({
    name,
    attributes,
    selfClosing,
    isEndTag,
    start,
    end,
}: {
    name: string;
    attributes: HTMLAttributeType[];
    selfClosing: boolean;
    isEndTag: boolean;
    start: number;
    end: number;
}): HTMLTokenType {
    if (isEndTag) return { type: "end-tag", name, start, end };

    return { type: "start-tag", name, attributes, selfClosing, start, end };
}

/** Whitespace, `/`, `>`, or `=`, which end an attribute name after its first character. */
function isAttributeNameEnd(code: number): boolean {
    return isTagNameEnd(code) || code === equalsSign;
}

/**
 * Tab, line feed, form feed, carriage return, or space.
 *
 * Carriage return is included because input preprocessing would have
 * turned it into a line feed.
 */
function isWhitespace(code: number): boolean {
    return (
        code === 0x20 ||
        code === 0x09 ||
        code === 0x0a ||
        code === 0x0c ||
        code === 0x0d
    );
}

/**
 * Reads a comment from its `<!--` through the comment states.
 *
 * The data is always one slice of the input, from after `<!--` to the
 * start of the closing `--` or `--!`, so the states only track where that
 * slice ends. `<!-->` and `<!--->` close with empty data. The
 * less-than-sign states only report nested-comment parse errors and do
 * not change the data, so they are not tracked.
 *
 * @param start - Index of the `<`.
 */
function readComment({
    html,
    start,
}: {
    html: string;
    start: number;
}): MarkupType {
    const dataStart = start + 4;
    if (html.charCodeAt(dataStart) === greaterThanSign) {
        return createComment({
            html,
            start,
            dataStart,
            dataEnd: dataStart,
            end: dataStart + 1,
        });
    }

    const startsWithDash = html.charCodeAt(dataStart) === hyphenMinus;
    if (startsWithDash && html.charCodeAt(dataStart + 1) === greaterThanSign) {
        return createComment({
            html,
            start,
            dataStart,
            dataEnd: dataStart,
            end: dataStart + 2,
        });
    }

    let state: "comment" | "endDash" | "end" | "endBang" = startsWithDash
        ? "endDash"
        : "comment";
    let dataEnd = dataStart;
    let index = startsWithDash ? dataStart + 1 : dataStart;
    while (index < html.length) {
        const code = html.charCodeAt(index);
        if (state === "comment") {
            const dash = html.indexOf("-", index);
            if (dash === -1) break;
            dataEnd = dash;
            state = "endDash";
            index = dash + 1;
            continue;
        }

        if (state === "endDash") {
            state = code === hyphenMinus ? "end" : "comment";
            if (state === "end") index += 1;
            continue;
        }

        if (state === "end") {
            if (code === greaterThanSign) {
                return createComment({
                    html,
                    start,
                    dataStart,
                    dataEnd,
                    end: index + 1,
                });
            }
            if (code === hyphenMinus) {
                dataEnd += 1;
                index += 1;
                continue;
            }

            state = code === exclamationMark ? "endBang" : "comment";
            if (state === "endBang") index += 1;
            continue;
        }

        if (code === greaterThanSign) {
            return createComment({
                html,
                start,
                dataStart,
                dataEnd,
                end: index + 1,
            });
        }
        if (code === hyphenMinus) {
            dataEnd = index;
            state = "endDash";
            index += 1;
            continue;
        }
        state = "comment";
    }

    return createComment({
        html,
        start,
        dataStart,
        dataEnd: state === "comment" ? html.length : dataEnd,
        end: html.length,
    });
}

/**
 * Whether `html` has `word` at `start`, comparing ASCII letters without case.
 *
 * @param word - Lowercase ASCII letters only. Setting bit `0x20` maps
 * only that letter's two cases onto it, so other characters never match.
 */
function matchesLowercaseWord({
    html,
    start,
    word,
}: {
    html: string;
    start: number;
    word: string;
}): boolean {
    if (start + word.length > html.length) return false;

    for (let offset = 0; offset < word.length; offset += 1) {
        if (
            (html.charCodeAt(start + offset) | 0x20) !==
            word.charCodeAt(offset)
        ) {
            return false;
        }
    }

    return true;
}

/** Builds a comment token with U+0000 in its data replaced by U+FFFD. */
function createComment({
    html,
    start,
    dataStart,
    dataEnd,
    end,
}: {
    html: string;
    start: number;
    dataStart: number;
    dataEnd: number;
    end: number;
}): MarkupType {
    const data = replaceNull(html.slice(dataStart, dataEnd));

    return { token: { type: "comment", data, start, end }, end };
}

/**
 * Reads a `<` in the script data escaped states that is not the end tag.
 *
 * `<script` followed by whitespace, `/`, or `>` enters the double escaped
 * state. Anything else stays escaped.
 *
 * @param start - Index of the `<`.
 * @returns The next state and the index to read next.
 */
function readEscapedLessThan({
    html,
    start,
}: {
    html: string;
    start: number;
}): { state: number; index: number } {
    if (html.charCodeAt(start + 1) === solidus) {
        return { state: scriptState.escaped, index: start + 2 };
    }

    const lettersEnd = skipASCIIAlpha({ html, start: start + 1 });
    if (
        isScriptName({ html, start: start + 1, end: lettersEnd }) &&
        isTagNameEnd(html.charCodeAt(lettersEnd))
    ) {
        return { state: scriptState.doubleEscaped, index: lettersEnd + 1 };
    }

    return {
        state: scriptState.escaped,
        index: Math.max(lettersEnd, start + 1),
    };
}

/**
 * The next escaped or double escaped state for a character that is not `<`.
 *
 * `-` moves from the plain state to dash and then to dash dash, `>` after
 * two dashes returns to script data, and any other character returns to
 * the plain state.
 *
 * @param plainState - `escaped` or `doubleEscaped`. The dash states follow it in `scriptState`.
 */
function nextDashState({
    code,
    state,
    plainState,
}: {
    code: number;
    state: number;
    plainState: number;
}): number {
    const dashDashState = plainState + 2;
    if (code === hyphenMinus) return Math.min(state + 1, dashDashState);
    if (code === greaterThanSign && state === dashDashState) {
        return scriptState.data;
    }

    return plainState;
}

/**
 * Reads a `<` in the script data double escaped states.
 *
 * `</script` followed by whitespace, `/`, or `>` returns to the escaped
 * state. Anything else stays double escaped.
 *
 * @param start - Index of the `<`.
 * @returns The next state and the index to read next.
 */
function readDoubleEscapedLessThan({
    html,
    start,
}: {
    html: string;
    start: number;
}): { state: number; index: number } {
    if (html.charCodeAt(start + 1) !== solidus) {
        return { state: scriptState.doubleEscaped, index: start + 1 };
    }

    const lettersEnd = skipASCIIAlpha({ html, start: start + 2 });
    if (
        isScriptName({ html, start: start + 2, end: lettersEnd }) &&
        isTagNameEnd(html.charCodeAt(lettersEnd))
    ) {
        return { state: scriptState.escaped, index: lettersEnd + 1 };
    }

    return { state: scriptState.doubleEscaped, index: lettersEnd };
}

/** Index of the first character at or after `start` that is not an ASCII letter. */
function skipASCIIAlpha({
    html,
    start,
}: {
    html: string;
    start: number;
}): number {
    let index = start;
    while (index < html.length && isASCIIAlpha(html.charCodeAt(index))) {
        index += 1;
    }

    return index;
}

/** Whether `html[start, end)` is `script` in any ASCII case. */
function isScriptName({
    html,
    start,
    end,
}: {
    html: string;
    start: number;
    end: number;
}): boolean {
    return (
        end - start === 6 &&
        matchesLowercaseWord({ html, start, word: "script" })
    );
}
