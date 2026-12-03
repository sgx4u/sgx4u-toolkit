import {
    cloneJSONContainer,
    defineOwnProperty,
} from "./define-own-property.util.js";
import { joinJSONPointer } from "./json-pointer.util.js";

/** How far the reader is willing to repair model text. */
export type JSONReadMode = "strict" | "repair";

/** What to do with a lexically complete number that touches the end of input. */
export type TruncatedNumberMode = "drop" | "keep";

/** Options for one scan. Callers validate public options before this. */
export interface JSONReadOptions {
    mode: JSONReadMode;
    maximumDepth: number;
    truncatedNumber: TruncatedNumberMode;
    /**
     * When `true`, a finished root value followed by more text ends the scan
     * instead of failing. `extractJSON` uses this so trailing prose is left
     * out of the slice.
     */
    stopAfterValue: boolean;
}

/** A successful scan. `truncatedAt` is `""` when `complete` is true. */
export interface JSONReadSuccess {
    ok: true;
    value: unknown;
    complete: boolean;
    truncatedAt: string;
    /** Index just after the value, before trailing whitespace. */
    endIndex: number;
}

/** The scan hit malformed text or ran out of value. `index` is where. */
export interface JSONReadFailure {
    ok: false;
    index: number;
}

export type JSONReadResult = JSONReadSuccess | JSONReadFailure;

type NumberStage =
    | "minus"
    | "zero"
    | "integer"
    | "dot"
    | "fraction"
    | "exponent"
    | "exponent-sign"
    | "exponent-digit";

type StringEscape = "none" | "backslash" | "unicode";

interface StringToken {
    kind: "string";
    quote: '"' | "'";
    text: string;
    escape: StringEscape;
    hex: string;
    placed: boolean;
}

interface NumberToken {
    kind: "number";
    text: string;
    stage: NumberStage;
}

interface LiteralToken {
    kind: "literal";
    text: string;
}

interface SlashToken {
    kind: "slash";
}

interface LineCommentToken {
    kind: "line-comment";
}

interface BlockCommentToken {
    kind: "block-comment";
    sawStar: boolean;
}

type Token =
    | { kind: "none" }
    | StringToken
    | NumberToken
    | LiteralToken
    | SlashToken
    | LineCommentToken
    | BlockCommentToken;

interface ArrayFrame {
    kind: "array";
    value: unknown[];
    phase: "value" | "comma";
}

interface ObjectFrame {
    kind: "object";
    value: object;
    phase: "key" | "colon" | "value" | "comma";
    key: string | undefined;
    /** True after a comma, so a following `}` is a trailing comma. */
    afterComma: boolean;
}

type Frame = ArrayFrame | ObjectFrame;

type Action = "ok" | "fail" | "stop" | "again";

export interface ReaderState {
    mode: JSONReadMode;
    maximumDepth: number;
    truncatedNumber: TruncatedNumberMode;
    stopAfterValue: boolean;
    stack: Frame[];
    root: unknown;
    rootSet: boolean;
    /** `"after"` once a root value has been closed by the input. */
    phase: "value" | "after";
    token: Token;
    failed: boolean;
    stopped: boolean;
    /**
     * True when finish had to close a string, drop a partial token, or insert
     * a bracket the input did not contain.
     */
    synthesized: boolean;
    truncatedAt: string;
    /** Absolute index of the character currently being read. */
    cursor: number;
    /** Exclusive end of the characters already handed to the reader. */
    consumedUntil: number;
    /** Index just after the root value's last real character. */
    valueEndIndex: number;
    failureIndex: number;
    /**
     * True after a snapshot was published. The next mutation copies the
     * container spine so the published value cannot change.
     */
    published: boolean;
}

const strictLiterals = ["true", "false", "null"] as const;
const repairLiterals = [
    "true",
    "false",
    "null",
    "True",
    "False",
    "None",
    "undefined",
    "NaN",
    "Infinity",
    "-Infinity",
] as const;

/** Creates a reader. Nothing is scanned until text is pushed. */
export function createJSONReader(options: JSONReadOptions): ReaderState {
    return {
        mode: options.mode,
        maximumDepth: options.maximumDepth,
        truncatedNumber: options.truncatedNumber,
        stopAfterValue: options.stopAfterValue,
        stack: [],
        root: undefined,
        rootSet: false,
        phase: "value",
        token: { kind: "none" },
        failed: false,
        stopped: false,
        synthesized: false,
        truncatedAt: "",
        cursor: 0,
        consumedUntil: 0,
        valueEndIndex: 0,
        failureIndex: 0,
        published: false,
    };
}

/**
 * Scans `text` from `fromIndex` to its end, continuing any reader state.
 * Each character is visited once.
 */
export function pushJSONText(
    state: ReaderState,
    text: string,
    fromIndex = 0,
): void {
    if (state.failed || state.stopped) return;

    let index = fromIndex;
    let repeated = false;
    while (index < text.length) {
        if (state.failed || state.stopped) return;
        const character = text.charAt(index);
        state.cursor = index;
        const action = consumeCharacter(state, character);
        if (action === "fail") {
            state.failed = true;
            state.failureIndex = index;
            state.consumedUntil = index;
            return;
        }
        if (action === "stop") {
            state.stopped = true;
            state.consumedUntil = index;
            return;
        }
        if (action === "again") {
            if (repeated) {
                state.failed = true;
                state.failureIndex = index;
                state.consumedUntil = index;
                return;
            }
            repeated = true;
            continue;
        }
        repeated = false;
        index += 1;
    }
    state.consumedUntil = index;
}

/** Applies end-of-input rules. Pending numbers stay out unless `keep` says so. */
export function finishJSONReader(state: ReaderState): void {
    if (state.failed || state.stopped) return;

    // A document that is only `12` is complete JSON. The same digits at the
    // end of an open container stay pending, because another digit may arrive.
    const rootCompleteNumber =
        state.stack.length === 0 &&
        state.token.kind === "number" &&
        numberIsComplete(state.token.stage);
    const rootCompleteLiteral =
        state.stack.length === 0 &&
        state.token.kind === "literal" &&
        lookupLiteral(state.token.text, state.mode).known;

    const open = state.token.kind !== "none" || state.stack.length > 0;
    if (open && !rootCompleteNumber && !rootCompleteLiteral) {
        state.truncatedAt = truncationPointer(state);
        state.synthesized = true;
    }

    resolveTokenAtEnd(state);
    if (state.failed) return;

    if (state.stack.length > 0) {
        const rootContainer = state.stack[0]?.value;
        state.stack.length = 0;
        state.root = rootContainer;
        state.rootSet = true;
        state.phase = "after";
    }
}

/**
 * The value a caller can show without changing it later.
 *
 * A number or literal that still touches the unscanned end is left out.
 * Setting `published` makes the next edit copy the spine first.
 */
export function publishJSONSnapshot(state: ReaderState): {
    value: unknown;
    hasValue: boolean;
    complete: boolean;
    failed: boolean;
} {
    const hasValue = state.rootSet || state.stack.length > 0;
    const value = state.stack.length > 0 ? state.stack[0]?.value : state.root;
    const complete = isComplete(state);
    if (hasValue && !state.failed) state.published = true;
    return {
        value,
        hasValue,
        complete,
        failed: state.failed,
    };
}

/** One-shot scan of `text`, optionally starting at `fromIndex`. */
export function readJSONValue(
    text: string,
    options: JSONReadOptions,
    fromIndex = 0,
): JSONReadResult {
    const state = createJSONReader(options);
    pushJSONText(state, text, fromIndex);
    if (!state.failed && !state.stopped) finishJSONReader(state);
    return resultFromState(state);
}

function resultFromState(state: ReaderState): JSONReadResult {
    if (state.failed || !state.rootSet) {
        return { ok: false, index: state.failureIndex };
    }
    const complete = isComplete(state);
    return {
        ok: true,
        value: state.root,
        complete,
        truncatedAt: complete ? "" : state.truncatedAt,
        endIndex: complete ? state.valueEndIndex : state.consumedUntil,
    };
}

function isComplete(state: ReaderState): boolean {
    return (
        state.rootSet &&
        !state.failed &&
        !state.synthesized &&
        state.phase === "after" &&
        state.stack.length === 0 &&
        state.token.kind === "none"
    );
}

function consumeCharacter(state: ReaderState, character: string): Action {
    const token = state.token;
    if (token.kind === "string") return consumeString(state, token, character);
    if (token.kind === "number") return consumeNumber(state, token, character);
    if (token.kind === "literal")
        return consumeLiteral(state, token, character);
    if (token.kind === "slash") return consumeSlash(state, character);
    if (token.kind === "line-comment") {
        if (character === "\n" || character === "\r") {
            state.token = { kind: "none" };
        }
        return "ok";
    }
    if (token.kind === "block-comment") {
        if (token.sawStar && character === "/") {
            state.token = { kind: "none" };
            return "ok";
        }
        token.sawStar = character === "*";
        return "ok";
    }

    // A finished root value does not absorb the prose or comment after it.
    // `extractJSON` stops so the slice ends on the value. A strict parse fails.
    if (state.phase === "after" && state.stack.length === 0) {
        if (isWhitespace(character)) return "ok";
        return state.stopAfterValue ? "stop" : "fail";
    }

    if (isWhitespace(character)) return "ok";

    if (character === "/") {
        if (state.mode !== "repair") return "fail";
        state.token = { kind: "slash" };
        return "ok";
    }

    if (character === ",") return consumeComma(state);
    if (character === ":") return consumeColon(state);
    if (character === "}") return closeContainer(state, "object");
    if (character === "]") return closeContainer(state, "array");
    if (character === "{") return openContainer(state, "object");
    if (character === "[") return openContainer(state, "array");
    if (character === '"' || character === "'") {
        return startString(state, character);
    }
    if (character === "-" || isDigit(character)) {
        return startNumber(state, character);
    }
    if (isWordStart(state, character)) return startLiteral(state, character);
    return failOrStop(state);
}

function consumeString(
    state: ReaderState,
    token: StringToken,
    character: string,
): Action {
    if (token.escape === "backslash") {
        return consumeEscape(state, token, character);
    }
    if (token.escape === "unicode") {
        return consumeUnicode(state, token, character);
    }
    if (character === token.quote) return closeString(state, token);
    if (character === "\\") {
        token.escape = "backslash";
        return "ok";
    }
    if (character.charCodeAt(0) < 0x20) {
        if (state.mode === "strict") return "fail";
    }
    token.text += character;
    if (!isKeyPosition(state)) writePartialString(state, token);
    return "ok";
}

function consumeEscape(
    state: ReaderState,
    token: StringToken,
    character: string,
): Action {
    token.escape = "none";
    if (character === "u") {
        token.escape = "unicode";
        token.hex = "";
        return "ok";
    }

    const simple = simpleEscape(character, token.quote, state.mode);
    if (simple !== undefined) {
        token.text += simple;
    } else if (state.mode === "repair") {
        token.text += character;
    } else {
        return "fail";
    }
    if (!isKeyPosition(state)) writePartialString(state, token);
    return "ok";
}

function consumeUnicode(
    state: ReaderState,
    token: StringToken,
    character: string,
): Action {
    if (!isHexDigit(character)) {
        if (state.mode === "repair") {
            // The short escape is dropped, and the character that ended it is
            // read as any other string character. It may be the closing
            // quote or the start of the next escape.
            token.escape = "none";
            return consumeString(state, token, character);
        }
        return "fail";
    }
    token.hex += character;
    if (token.hex.length < 4) return "ok";
    token.text += String.fromCharCode(Number.parseInt(token.hex, 16));
    token.hex = "";
    token.escape = "none";
    if (!isKeyPosition(state)) writePartialString(state, token);
    return "ok";
}

function closeString(state: ReaderState, token: StringToken): Action {
    const text = token.text;
    const placed = token.placed;
    state.token = { kind: "none" };
    if (isKeyPosition(state)) {
        return commitPrimitive(state, text);
    }
    if (!placed) return commitPrimitive(state, text);
    return advanceAfterPlacedValue(state);
}

function consumeNumber(
    state: ReaderState,
    token: NumberToken,
    character: string,
): Action {
    if (isValueDelimiter(character, state.mode)) {
        if (!numberIsComplete(token.stage)) return "fail";
        const value = JSON.parse(token.text);
        state.token = { kind: "none" };
        const committed = commitPrimitive(state, value);
        if (committed === "fail") return "fail";
        return "again";
    }
    return appendNumber(state, token, character);
}

function appendNumber(
    state: ReaderState,
    token: NumberToken,
    character: string,
): Action {
    const digit = isDigit(character);
    if (token.stage === "minus") {
        if (character === "I" && state.mode === "repair") {
            state.token = { kind: "literal", text: "-I" };
            return "ok";
        }
        if (!digit) return "fail";
        token.text += character;
        token.stage = character === "0" ? "zero" : "integer";
        return "ok";
    }
    if (token.stage === "zero") {
        if (character === ".") {
            token.text += character;
            token.stage = "dot";
            return "ok";
        }
        if (character === "e" || character === "E") {
            token.text += character;
            token.stage = "exponent";
            return "ok";
        }
        return "fail";
    }
    if (token.stage === "integer") {
        if (digit) {
            token.text += character;
            return "ok";
        }
        if (character === ".") {
            token.text += character;
            token.stage = "dot";
            return "ok";
        }
        if (character === "e" || character === "E") {
            token.text += character;
            token.stage = "exponent";
            return "ok";
        }
        return "fail";
    }
    if (token.stage === "dot") {
        if (!digit) return "fail";
        token.text += character;
        token.stage = "fraction";
        return "ok";
    }
    if (token.stage === "fraction") {
        if (digit) {
            token.text += character;
            return "ok";
        }
        if (character === "e" || character === "E") {
            token.text += character;
            token.stage = "exponent";
            return "ok";
        }
        return "fail";
    }
    if (token.stage === "exponent") {
        if (character === "+" || character === "-") {
            token.text += character;
            token.stage = "exponent-sign";
            return "ok";
        }
        if (!digit) return "fail";
        token.text += character;
        token.stage = "exponent-digit";
        return "ok";
    }
    if (token.stage === "exponent-sign") {
        if (!digit) return "fail";
        token.text += character;
        token.stage = "exponent-digit";
        return "ok";
    }
    if (digit) {
        token.text += character;
        return "ok";
    }
    return "fail";
}

function consumeLiteral(
    state: ReaderState,
    token: LiteralToken,
    character: string,
): Action {
    if (isValueDelimiter(character, state.mode)) {
        return finishWord(state, token.text);
    }
    token.text += character;
    return "ok";
}

function finishWord(state: ReaderState, text: string): Action {
    state.token = { kind: "none" };
    if (isKeyPosition(state)) {
        const committed = commitPrimitive(state, text);
        if (committed === "fail") return "fail";
        return "again";
    }
    // Only a key may be a bare word. In value position an unknown word is
    // prose, such as `[todo]`, and the scan fails so extraction moves on.
    const literal = lookupLiteral(text, state.mode);
    if (!literal.known) return "fail";
    const committed = commitPrimitive(state, literal.value);
    if (committed === "fail") return "fail";
    return "again";
}

function consumeSlash(state: ReaderState, character: string): Action {
    if (character === "/") {
        state.token = { kind: "line-comment" };
        return "ok";
    }
    if (character === "*") {
        state.token = { kind: "block-comment", sawStar: false };
        return "ok";
    }
    return "fail";
}

function startString(state: ReaderState, quote: '"' | "'"): Action {
    if (quote === "'" && state.mode !== "repair") return "fail";
    const role = quoteRole(state);
    if (role === "stop") return "stop";
    if (role === "no") return "fail";
    if (role === "key") prepareKey(state);
    else prepareValue(state);
    state.token = {
        kind: "string",
        quote,
        text: "",
        escape: "none",
        hex: "",
        placed: false,
    };
    return "ok";
}

function startNumber(state: ReaderState, character: string): Action {
    const role = beginValue(state);
    if (role === "stop") return "stop";
    if (role !== "ok") return "fail";
    state.token = {
        kind: "number",
        text: character,
        stage:
            character === "-"
                ? "minus"
                : character === "0"
                  ? "zero"
                  : "integer",
    };
    return "ok";
}

function startLiteral(state: ReaderState, character: string): Action {
    const role = quoteRole(state);
    if (role === "stop") return "stop";
    if (role === "no") return "fail";
    if (role === "key") {
        if (state.mode !== "repair") return "fail";
        prepareKey(state);
    } else {
        prepareValue(state);
    }
    state.token = { kind: "literal", text: character };
    return "ok";
}

function openContainer(state: ReaderState, kind: "array" | "object"): Action {
    const role = beginValue(state);
    if (role === "stop") return "stop";
    if (role !== "ok") return "fail";
    if (state.stack.length + 1 > state.maximumDepth) return "fail";

    prepareMutation(state);
    if (kind === "array") {
        const value: unknown[] = [];
        attachContainer(state, value);
        state.stack.push({ kind: "array", value, phase: "value" });
        return "ok";
    }
    const value: object = {};
    attachContainer(state, value);
    state.stack.push({
        kind: "object",
        value,
        phase: "key",
        key: undefined,
        afterComma: false,
    });
    return "ok";
}

function closeContainer(state: ReaderState, kind: "array" | "object"): Action {
    const frame = topFrame(state);
    if (frame === undefined || frame.kind !== kind) return "fail";
    if (frame.kind === "array") {
        if (frame.phase === "value" && frame.value.length > 0) {
            if (state.mode !== "repair") return "fail";
        }
    } else {
        if (frame.phase === "colon" || frame.phase === "value") return "fail";
        if (
            frame.phase === "key" &&
            frame.afterComma &&
            state.mode !== "repair"
        ) {
            return "fail";
        }
    }

    state.stack.pop();
    if (state.stack.length === 0) {
        state.root = frame.value;
        state.rootSet = true;
        state.phase = "after";
        state.valueEndIndex = state.cursor + 1;
        return "ok";
    }
    return advanceAfterPlacedValue(state);
}

function consumeComma(state: ReaderState): Action {
    const frame = topFrame(state);
    if (frame === undefined) return "fail";
    if (frame.kind === "array") {
        if (frame.phase !== "comma") return "fail";
        frame.phase = "value";
        return "ok";
    }
    if (frame.phase !== "comma") return "fail";
    frame.phase = "key";
    frame.key = undefined;
    frame.afterComma = true;
    return "ok";
}

function consumeColon(state: ReaderState): Action {
    const frame = topFrame(state);
    if (
        frame === undefined ||
        frame.kind !== "object" ||
        frame.phase !== "colon"
    ) {
        return "fail";
    }
    frame.phase = "value";
    return "ok";
}

function resolveTokenAtEnd(state: ReaderState): void {
    const token = state.token;
    state.token = { kind: "none" };
    if (token.kind === "none") return;
    if (token.kind === "line-comment" || token.kind === "block-comment") return;
    if (token.kind === "slash") {
        state.failed = true;
        state.failureIndex = state.consumedUntil;
        return;
    }
    if (token.kind === "string") {
        if (token.escape !== "none") {
            // A trailing backslash or a short `\u` sequence is an incomplete
            // escape. Drop it and close the string. Do not keep reading.
            token.escape = "none";
        }
        if (isKeyPosition(state)) return;
        if (!token.placed) commitPrimitive(state, token.text);
        else advanceAfterPlacedValue(state);
        return;
    }
    if (token.kind === "number") {
        const atRoot = state.stack.length === 0;
        const completeNumber = numberIsComplete(token.stage);
        if (completeNumber && (atRoot || state.truncatedNumber === "keep")) {
            commitPrimitive(state, JSON.parse(token.text));
        }
        return;
    }
    if (isKeyPosition(state)) {
        commitPrimitive(state, token.text);
        return;
    }
    const literal = lookupLiteral(token.text, state.mode);
    if (literal.known) {
        commitPrimitive(state, literal.value);
        return;
    }
    // A cut-off `tru` is dropped like a cut-off number. Any other word in
    // value position is not JSON.
    if (isProperLiteralPrefix(token.text, state.mode)) return;
    state.failed = true;
    state.failureIndex = state.consumedUntil;
}

function commitPrimitive(state: ReaderState, value: unknown): Action {
    if (state.stack.length === 0) {
        if (state.phase === "after") return "fail";
        state.root = value;
        state.rootSet = true;
        state.phase = "after";
        state.valueEndIndex = state.cursor + 1;
        return "ok";
    }

    const frame = topFrame(state);
    if (frame === undefined) return "fail";
    if (frame.kind === "object" && frame.phase === "key") {
        // A key only names the next property. It leaves the value as it was,
        // so a published snapshot must stay the same object.
        if (typeof value !== "string") return "fail";
        frame.key = value;
        frame.phase = "colon";
        return "ok";
    }
    prepareMutation(state);
    if (frame.kind === "array") {
        if (frame.phase !== "value") return "fail";
        frame.value.push(value);
        frame.phase = "comma";
        return "ok";
    }
    if (frame.phase !== "value" || frame.key === undefined) return "fail";
    defineOwnProperty(frame.value, frame.key, value);
    frame.phase = "comma";
    frame.key = undefined;
    return "ok";
}

function advanceAfterPlacedValue(state: ReaderState): Action {
    if (state.stack.length === 0) {
        state.phase = "after";
        state.valueEndIndex = state.cursor + 1;
        return "ok";
    }
    const frame = topFrame(state);
    if (frame === undefined) return "fail";
    if (frame.kind === "array") {
        frame.phase = "comma";
        return "ok";
    }
    if (frame.phase === "value") {
        frame.phase = "comma";
        frame.key = undefined;
        return "ok";
    }
    return "fail";
}

function writePartialString(state: ReaderState, token: StringToken): void {
    if (state.stack.length === 0) {
        state.root = token.text;
        state.rootSet = true;
        state.published = false;
        token.placed = true;
        return;
    }

    const frame = topFrame(state);
    if (frame === undefined) return;
    if (frame.kind === "object" && frame.phase === "key") return;

    prepareMutation(state);
    if (frame.kind === "array") {
        if (!token.placed) frame.value.push(token.text);
        else frame.value[frame.value.length - 1] = token.text;
    } else if (frame.key !== undefined) {
        defineOwnProperty(frame.value, frame.key, token.text);
    }
    token.placed = true;
}

function attachContainer(state: ReaderState, value: object): void {
    if (state.stack.length === 0) {
        state.root = value;
        state.rootSet = true;
        return;
    }
    const frame = topFrame(state);
    if (frame === undefined) return;
    if (frame.kind === "array") {
        frame.value.push(value);
        return;
    }
    if (frame.key !== undefined)
        defineOwnProperty(frame.value, frame.key, value);
}

/**
 * Copies containers from the root down to the open value so a previously
 * published snapshot keeps the old objects.
 */
function prepareMutation(state: ReaderState): void {
    if (!state.published || state.stack.length === 0) return;

    const rootFrame = state.stack[0];
    if (rootFrame === undefined) return;
    replaceFrameValue(rootFrame, cloneJSONContainer(rootFrame.value));
    state.root = rootFrame.value;

    for (let index = 1; index < state.stack.length; index += 1) {
        const parent = state.stack[index - 1];
        const child = state.stack[index];
        if (parent === undefined || child === undefined) return;
        replaceFrameValue(child, cloneJSONContainer(child.value));
        if (parent.kind === "array") {
            const childIndex = parent.value.length - 1;
            if (childIndex >= 0) parent.value[childIndex] = child.value;
        } else if (parent.key !== undefined) {
            defineOwnProperty(parent.value, parent.key, child.value);
        }
    }
    state.published = false;
}

function truncationPointer(state: ReaderState): string {
    const segments: string[] = [];
    for (let index = 0; index < state.stack.length; index += 1) {
        const frame = state.stack[index];
        if (frame === undefined) continue;
        const isLast = index === state.stack.length - 1;
        if (frame.kind === "array") {
            const partialString =
                isLast &&
                state.token.kind === "string" &&
                state.token.placed &&
                frame.value.length > 0;
            const valueStarted =
                !isLast ||
                partialString ||
                state.token.kind !== "none" ||
                frame.phase === "value";
            if (valueStarted) {
                // A child container is already the last element. A value
                // that has not started yet is the next one.
                const elementIndex =
                    partialString || !isLast
                        ? frame.value.length - 1
                        : frame.value.length;
                segments.push(String(elementIndex));
            }
            continue;
        }
        if (
            frame.key !== undefined &&
            (frame.phase === "colon" || frame.phase === "value" || !isLast)
        ) {
            segments.push(frame.key);
        }
    }
    return joinJSONPointer(segments);
}

function beginValue(state: ReaderState): "ok" | "stop" | "no" {
    if (state.stack.length === 0) {
        if (state.phase === "after") {
            return state.stopAfterValue ? "stop" : "no";
        }
        return "ok";
    }
    const frame = topFrame(state);
    if (frame === undefined) return "no";
    if (frame.kind === "array") {
        if (frame.phase === "value") return "ok";
        if (frame.phase === "comma" && state.mode === "repair") {
            frame.phase = "value";
            return "ok";
        }
        return "no";
    }
    if (frame.phase === "value") return "ok";
    return "no";
}

function quoteRole(state: ReaderState): "key" | "value" | "stop" | "no" {
    if (state.stack.length === 0) {
        if (state.phase === "after") {
            return state.stopAfterValue ? "stop" : "no";
        }
        return "value";
    }
    const frame = topFrame(state);
    if (frame === undefined) return "no";
    if (frame.kind === "array") {
        if (frame.phase === "value") return "value";
        if (frame.phase === "comma" && state.mode === "repair") return "value";
        return "no";
    }
    if (frame.phase === "key") return "key";
    if (frame.phase === "value") return "value";
    if (frame.phase === "comma" && state.mode === "repair") return "key";
    return "no";
}

function prepareValue(state: ReaderState): void {
    const frame = topFrame(state);
    if (frame?.kind === "array" && frame.phase === "comma")
        frame.phase = "value";
}

function prepareKey(state: ReaderState): void {
    const frame = topFrame(state);
    if (frame?.kind === "object" && frame.phase === "comma") {
        frame.phase = "key";
        frame.afterComma = false;
    }
}

function failOrStop(state: ReaderState): Action {
    if (
        state.stopAfterValue &&
        state.phase === "after" &&
        state.stack.length === 0
    ) {
        return "stop";
    }
    return "fail";
}

function isKeyPosition(state: ReaderState): boolean {
    const frame = topFrame(state);
    return frame?.kind === "object" && frame.phase === "key";
}

function topFrame(state: ReaderState): Frame | undefined {
    return state.stack[state.stack.length - 1];
}

function numberIsComplete(stage: NumberStage): boolean {
    return (
        stage === "zero" ||
        stage === "integer" ||
        stage === "fraction" ||
        stage === "exponent-digit"
    );
}

function lookupLiteral(
    text: string,
    mode: JSONReadMode,
): { known: true; value: unknown } | { known: false } {
    if (text === "true") return { known: true, value: true };
    if (text === "false") return { known: true, value: false };
    if (text === "null") return { known: true, value: null };
    if (mode === "repair") {
        if (text === "True") return { known: true, value: true };
        if (text === "False") return { known: true, value: false };
        if (
            text === "None" ||
            text === "undefined" ||
            text === "NaN" ||
            text === "Infinity" ||
            text === "-Infinity"
        ) {
            return { known: true, value: null };
        }
    }
    return { known: false };
}

function isProperLiteralPrefix(text: string, mode: JSONReadMode): boolean {
    const words = mode === "repair" ? repairLiterals : strictLiterals;
    for (const word of words) {
        if (word.startsWith(text) && word !== text) return true;
    }
    return false;
}

function isWordStart(state: ReaderState, character: string): boolean {
    if (state.mode === "strict") {
        return character === "t" || character === "f" || character === "n";
    }
    const code = character.charCodeAt(0);
    return code > 0x20 && !isStructural(character) && !isDigit(character);
}

function isValueDelimiter(character: string, mode: JSONReadMode): boolean {
    if (isWhitespace(character)) return true;
    if (
        character === "," ||
        character === "}" ||
        character === "]" ||
        character === ":" ||
        character === "{" ||
        character === "[" ||
        character === '"'
    ) {
        return true;
    }
    if (mode === "repair" && (character === "/" || character === "'"))
        return true;
    return false;
}

function isWhitespace(character: string): boolean {
    return (
        character === " " ||
        character === "\n" ||
        character === "\r" ||
        character === "\t"
    );
}

function isDigit(character: string): boolean {
    const code = character.charCodeAt(0);
    return code >= 48 && code <= 57;
}

function isHexDigit(character: string): boolean {
    const code = character.charCodeAt(0);
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 70) ||
        (code >= 97 && code <= 102)
    );
}

function isStructural(character: string): boolean {
    return (
        character === "{" ||
        character === "}" ||
        character === "[" ||
        character === "]" ||
        character === "," ||
        character === ":" ||
        character === '"' ||
        character === "'" ||
        character === "/" ||
        character === "\\"
    );
}

function replaceFrameValue(frame: Frame, clone: object): void {
    if (frame.kind === "array") {
        if (Array.isArray(clone)) frame.value = clone;
        return;
    }
    frame.value = clone;
}

function simpleEscape(
    character: string,
    quote: '"' | "'",
    mode: JSONReadMode,
): string | undefined {
    if (character === '"') return '"';
    if (character === "\\") return "\\";
    if (character === "/") return "/";
    if (character === "b") return "\b";
    if (character === "f") return "\f";
    if (character === "n") return "\n";
    if (character === "r") return "\r";
    if (character === "t") return "\t";
    // `\'` is not a JSON escape. Repair and single-quoted strings accept it.
    if (character === "'" && (mode === "repair" || quote === "'")) return "'";
    return undefined;
}
