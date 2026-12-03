import type { DeepPartial } from "../types/deep-partial.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import {
    assertMaximumDepth,
    assertOptionsObject,
    assertSchema,
    validateWithSchema,
} from "../utils/assert-json-options.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import {
    assertJSONStreamSource,
    createStreamDecoder,
    openJSONSource,
    type JSONStreamSource,
} from "../utils/open-json-source.util.js";
import {
    createJSONReader,
    finishJSONReader,
    publishJSONSnapshot,
    pushJSONText,
    type ReaderState,
} from "../utils/read-json-value.util.js";
import type {
    CreateJSONStreamOptions,
    JSONStream,
    JSONStreamEmitMode,
    JSONStreamUpdate,
} from "./create-json-stream.type.js";

/**
 * Returns a reader that parses a JSON value as chunks arrive.
 *
 * Each chunk is scanned once. A number is not emitted until `,`, `}`, `]`,
 * or whitespace follows it, so an emitted value only grows. Text after the
 * first complete value is ignored: the complete update is yielded and the
 * iterator ends.
 *
 * @param options - `schema`, `emit`, and `maximumDepth`. Every field is optional.
 * @returns `{ read }`. `read` accepts a `ReadableStream` or an async iterable.
 * @throws {TypeError} When an option has the wrong type, `schema` is not a Standard Schema, or `source` is not a stream.
 * @throws {RangeError} When `maximumDepth` is not an integer greater than or equal to 1.
 * @example
 * const updates = [];
 * for await (const update of createJSONStream().read(stream)) updates.push(update);
 */
export function createJSONStream<Output = unknown>(
    options?: CreateJSONStreamOptions<Output>,
): JSONStream<Output> {
    assertOptionsObject(options, "createJSONStream", "options");
    const source = options ?? {};
    assertSchema(source.schema, "createJSONStream", "options.schema");
    const emit = assertEmit(source.emit);
    const maximumDepth = assertMaximumDepth(
        source.maximumDepth,
        "createJSONStream",
        "options.maximumDepth",
    );
    const schema = source.schema;

    return {
        read(streamSource: JSONStreamSource) {
            assertJSONStreamSource(streamSource, "createJSONStream", "source");
            const chunks = openJSONSource(
                streamSource,
                "createJSONStream",
                "source",
            );
            const updates = readJSONStream({
                chunks,
                emit,
                maximumDepth,
                schema,
            });
            return {
                [Symbol.asyncIterator]() {
                    return {
                        next: () => updates.next(),
                        async return(
                            value: undefined,
                        ): Promise<IteratorResult<JSONStreamUpdate<Output>>> {
                            // Cancel the source before closing the generator, so a
                            // read that is still waiting can finish.
                            await chunks.return?.();
                            return updates.return(value);
                        },
                    };
                },
            };
        },
    };
}

function assertEmit(emit: unknown): JSONStreamEmitMode {
    if (emit === undefined) return "changes";
    if (emit !== "changes" && emit !== "every-chunk") {
        throw new TypeError(
            formatExpectedError(
                "createJSONStream",
                "options.emit",
                '"changes" or "every-chunk"',
                emit,
            ),
        );
    }
    return emit;
}

async function* readJSONStream<Output>(input: {
    chunks: AsyncIterator<
        import("../utils/open-json-source.util.js").JSONStreamChunk
    >;
    emit: JSONStreamEmitMode;
    maximumDepth: number;
    schema: CreateJSONStreamOptions<Output>["schema"];
}): AsyncGenerator<JSONStreamUpdate<Output>> {
    const iterator = input.chunks;
    const decoder = createStreamDecoder();
    const state = createJSONReader({
        mode: "strict",
        maximumDepth: input.maximumDepth,
        truncatedNumber: "drop",
        // Text after the first complete value ends the read instead of
        // failing it. Where a chunk boundary falls then cannot decide
        // whether the complete value is yielded.
        stopAfterValue: true,
    });
    const seen = new SeenUpdate();

    try {
        while (true) {
            const step = await iterator.next();
            if (step.done) break;
            const text = decoder.decode(step.value);
            if (text.length > 0) pushJSONText(state, text);
            if (state.failed) return;
            const update = seen.take(state, input.emit === "every-chunk");
            // With a schema, the complete update waits for the end of the
            // stream so it is yielded once, already validated.
            const heldForSchema =
                input.schema !== undefined && update?.complete === true;
            if (update && !heldForSchema) {
                yield {
                    value: update.value as DeepPartial<Output>,
                    complete: update.complete,
                };
            }
            if (state.stopped) break;
        }

        const flushed = decoder.flush();
        if (flushed.length > 0) pushJSONText(state, flushed);
        if (state.failed) return;
        finishJSONReader(state);
        if (state.failed || !state.rootSet) return;

        const finalUpdate = seen.take(state, false);
        if (input.schema !== undefined && seen.complete) {
            yield await validatedUpdate(input.schema, seen.value, true);
            return;
        }
        if (finalUpdate) {
            yield {
                value: finalUpdate.value as DeepPartial<Output>,
                complete: finalUpdate.complete,
            };
        }
    } finally {
        await iterator.return?.();
    }
}

async function validatedUpdate<Output>(
    schema: StandardSchemaV1<unknown, Output>,
    value: unknown,
    complete: boolean,
): Promise<JSONStreamUpdate<Output>> {
    const validated = await validateWithSchema(schema, value);
    if (validated.ok) {
        return {
            value: validated.value as DeepPartial<Output>,
            complete,
            issues: [],
        };
    }
    return {
        value: value as DeepPartial<Output>,
        complete,
        issues: validated.issues,
    };
}

/** Remembers the last yielded snapshot so `"changes"` can skip a repeat. */
class SeenUpdate {
    value: unknown = undefined;
    complete = false;
    hasValue = false;

    take(
        state: ReaderState,
        force: boolean,
    ): { value: DeepPartial<unknown>; complete: boolean } | undefined {
        const snapshot = publishJSONSnapshot(state);
        if (!snapshot.hasValue || snapshot.failed) return undefined;
        const changed =
            !this.hasValue ||
            snapshot.value !== this.value ||
            snapshot.complete !== this.complete;
        this.hasValue = true;
        this.value = snapshot.value;
        this.complete = snapshot.complete;
        if (!force && !changed) return undefined;
        return {
            value: snapshot.value as DeepPartial<unknown>,
            complete: snapshot.complete,
        };
    }
}
