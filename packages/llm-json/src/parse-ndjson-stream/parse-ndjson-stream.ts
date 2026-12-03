import type { DeepPartial } from "../types/deep-partial.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import {
    assertMaximumDepth,
    assertOptionsObject,
    assertSchema,
    validateWithSchema,
} from "../utils/assert-json-options.util.js";
import {
    assertJSONStreamSource,
    createStreamDecoder,
    openJSONSource,
} from "../utils/open-json-source.util.js";
import {
    createJSONReader,
    finishJSONReader,
    publishJSONSnapshot,
    pushJSONText,
    type ReaderState,
} from "../utils/read-json-value.util.js";
import type {
    NDJSONStreamItem,
    ParseNDJSONStreamOptions,
} from "./parse-ndjson-stream.type.js";

/**
 * Parses JSON Lines, including a last line that is still incomplete.
 *
 * Lines end on `\n`, and a preceding `\r` is ignored. Blank lines are
 * skipped. A malformed line yields `value: undefined` and one issue, and
 * the stream continues.
 *
 * @param options - `source`, plus optional `schema` and `maximumDepth`.
 * @returns One item per non-blank line, and partial items while the current line is still open. An unfinished last line ends with its latest partial item, not a copy of it.
 * @throws {TypeError} When `options` or `source` has the wrong type, or `schema` is not a Standard Schema.
 * @throws {RangeError} When `maximumDepth` is not an integer greater than or equal to 1.
 * @example
 * for await (const item of parseNDJSONStream({ source })) {
 *   // item.value, item.line
 * }
 */
export function parseNDJSONStream<Output = unknown>(
    options: ParseNDJSONStreamOptions<Output>,
): AsyncGenerator<NDJSONStreamItem<Output>> {
    assertOptionsObject(options, "parseNDJSONStream", "options");
    assertJSONStreamSource(
        options.source,
        "parseNDJSONStream",
        "options.source",
    );
    assertSchema(options.schema, "parseNDJSONStream", "options.schema");
    const maximumDepth = assertMaximumDepth(
        options.maximumDepth,
        "parseNDJSONStream",
        "options.maximumDepth",
    );
    return iterateNDJSON({
        source: options.source,
        schema: options.schema,
        maximumDepth,
    });
}

async function* iterateNDJSON<Output>(input: {
    source: ParseNDJSONStreamOptions<Output>["source"];
    schema: ParseNDJSONStreamOptions<Output>["schema"];
    maximumDepth: number;
}): AsyncGenerator<NDJSONStreamItem<Output>> {
    const schema = input.schema;
    const maximumDepth = input.maximumDepth;
    const iterator = openJSONSource(
        input.source,
        "parseNDJSONStream",
        "options.source",
    );
    const decoder = createStreamDecoder();
    let line = createLine(maximumDepth);
    let lineNumber = 1;
    let heldCarriageReturn = false;

    try {
        while (true) {
            const step = await iterator.next();
            if (step.done) break;
            let text = decoder.decode(step.value);
            if (heldCarriageReturn) {
                text = `\r${text}`;
                heldCarriageReturn = false;
            }
            if (text.endsWith("\r")) {
                heldCarriageReturn = true;
                text = text.slice(0, -1);
            }

            let start = 0;
            for (let index = 0; index < text.length; index += 1) {
                if (text[index] !== "\n") continue;
                const piece = text.slice(start, index);
                start = index + 1;
                pushLine(line, piece);
                const settled = await settleLine({
                    line,
                    lineNumber,
                    schema,
                    partial: false,
                });
                if (settled) yield settled;
                lineNumber += 1;
                line = createLine(maximumDepth);
            }

            const tail = text.slice(start);
            if (tail.length > 0) {
                pushLine(line, tail);
                const partial = partialItem<Output>(line, lineNumber);
                if (partial) yield partial;
            }
        }

        if (heldCarriageReturn) pushLine(line, "\r");
        const flushed = decoder.flush();
        if (flushed.length > 0) pushLine(line, flushed);
        if (!line.blank) {
            const settled = await settleLine({
                line,
                lineNumber,
                schema,
                partial: true,
            });
            if (settled && !repeatsPartialItem(line, settled)) yield settled;
        }
    } finally {
        await iterator.return?.();
    }
}

interface OpenLine {
    reader: ReaderState;
    blank: boolean;
    value: unknown;
    hasValue: boolean;
}

function createLine(maximumDepth: number): OpenLine {
    return {
        reader: createJSONReader({
            mode: "strict",
            maximumDepth,
            truncatedNumber: "drop",
            stopAfterValue: false,
        }),
        blank: true,
        value: undefined,
        hasValue: false,
    };
}

function pushLine(line: OpenLine, text: string): void {
    if (text.length === 0 || line.reader.failed) return;
    if (hasNonWhitespace(text)) line.blank = false;
    pushJSONText(line.reader, text);
}

async function settleLine<Output>(input: {
    line: OpenLine;
    lineNumber: number;
    schema: ParseNDJSONStreamOptions<Output>["schema"];
    /** True for the last line, which may still be incomplete. */
    partial: boolean;
}): Promise<NDJSONStreamItem<Output> | undefined> {
    if (input.line.blank) return undefined;
    finishJSONReader(input.line.reader);
    const snapshot = publishJSONSnapshot(input.line.reader);
    const parsed = snapshot.hasValue && !input.line.reader.failed;
    if (!parsed || (!input.partial && !snapshot.complete)) {
        return {
            value: undefined,
            complete: false,
            line: input.lineNumber,
            issues: [
                {
                    message: `Line ${input.lineNumber} is not valid JSON.`,
                },
            ],
        };
    }

    let value: unknown = snapshot.value;
    let issues: readonly StandardSchemaV1.Issue[] = [];
    if (input.schema !== undefined && snapshot.complete) {
        const validated = await validateWithSchema(input.schema, value);
        if (validated.ok) value = validated.value;
        else issues = validated.issues;
    }

    return {
        value: value as Output | DeepPartial<Output>,
        complete: snapshot.complete,
        line: input.lineNumber,
        issues,
    };
}

function partialItem<Output>(
    line: OpenLine,
    lineNumber: number,
): NDJSONStreamItem<Output> | undefined {
    if (line.blank || line.reader.failed) return undefined;
    const snapshot = publishJSONSnapshot(line.reader);
    if (!snapshot.hasValue || snapshot.failed || snapshot.complete) {
        return undefined;
    }
    if (line.hasValue && snapshot.value === line.value) return undefined;
    line.hasValue = true;
    line.value = snapshot.value;
    return {
        value: snapshot.value as DeepPartial<Output>,
        complete: false,
        line: lineNumber,
        issues: [],
    };
}

/**
 * True when the settled item for an unfinished last line says what the last
 * partial item already said. The consumer has that value, so repeating it
 * would only add a second identical item at the end of the stream.
 */
function repeatsPartialItem<Output>(
    line: OpenLine,
    settled: NDJSONStreamItem<Output>,
): boolean {
    return (
        line.hasValue &&
        !settled.complete &&
        settled.issues.length === 0 &&
        settled.value === line.value
    );
}

function hasNonWhitespace(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const character = text[index];
        if (
            character !== " " &&
            character !== "\n" &&
            character !== "\r" &&
            character !== "\t"
        ) {
            return true;
        }
    }
    return false;
}
