import { describeReceived, formatExpectedError } from "@sgx4u/internal";

/** One chunk from a JSON byte or text stream. */
export type JsonStreamChunk = string | Uint8Array;

/**
 * A web `ReadableStream` of text or bytes.
 *
 * The shape is structural so a host stream is accepted without importing a
 * runtime.
 */
export type JsonReadableStream = {
    getReader(): {
        read(): Promise<{ done: boolean; value?: JsonStreamChunk }>;
        cancel(): Promise<void>;
        releaseLock(): void;
    };
};

/** Text or bytes, as a stream or any async iterable. */
export type JsonStreamSource =
    JsonReadableStream | AsyncIterable<JsonStreamChunk>;

/** Throws when `source` cannot produce chunks. */
export function assertJsonStreamSource(
    source: unknown,
    functionName: string,
    parameterPath: string,
): asserts source is JsonStreamSource {
    if (typeof source !== "object" || source === null) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "a ReadableStream or an async iterable",
                source,
            ),
        );
    }
    if (isReadableStream(source) || isAsyncIterable(source)) return;
    throw new TypeError(
        formatExpectedError(
            functionName,
            parameterPath,
            "a ReadableStream or an async iterable",
            source,
        ),
    );
}

/**
 * Reads `source` one chunk at a time.
 *
 * A `ReadableStream` reader is cancelled when the iterator is closed, which
 * releases its lock. An async iterable's own `return` is called instead.
 */
export function openJsonSource(
    source: JsonStreamSource,
    functionName: string,
    parameterPath: string,
): AsyncIterator<JsonStreamChunk> {
    if (isReadableStream(source)) {
        return readerIterator(source, functionName, parameterPath);
    }
    return source[Symbol.asyncIterator]();
}

/**
 * Decodes UTF-8 across chunks.
 *
 * `stream: true` keeps a split code unit for the next chunk. Strings pass
 * through unchanged.
 */
export function createStreamDecoder(): {
    decode: (chunk: JsonStreamChunk) => string;
    flush: () => string;
} {
    const decoder = new TextDecoder("utf-8", { fatal: false });
    let sawBytes = false;
    return {
        decode(chunk) {
            if (typeof chunk === "string") return chunk;
            sawBytes = true;
            return decoder.decode(chunk, { stream: true });
        },
        flush() {
            if (!sawBytes) return "";
            return decoder.decode();
        },
    };
}

function isReadableStream(source: object): source is JsonReadableStream {
    return (
        "getReader" in source &&
        typeof (source as { getReader?: unknown }).getReader === "function"
    );
}

function isAsyncIterable(
    source: object,
): source is AsyncIterable<JsonStreamChunk> {
    return (
        typeof (source as { [Symbol.asyncIterator]?: unknown })[
            Symbol.asyncIterator
        ] === "function"
    );
}

function readerIterator(
    source: JsonReadableStream,
    functionName: string,
    parameterPath: string,
): AsyncIterator<JsonStreamChunk> {
    const reader = source.getReader();
    let released = false;

    async function release(cancel: boolean): Promise<void> {
        if (released) return;
        released = true;
        // `cancel` does not drop the reader lock. `releaseLock` does, including
        // after a cancel, so a later `getReader` can run.
        try {
            if (cancel) await reader.cancel();
        } finally {
            reader.releaseLock();
        }
    }

    return {
        async next() {
            if (released) return { done: true, value: undefined };
            let result: { done: boolean; value?: JsonStreamChunk };
            try {
                result = await reader.read();
            } catch (error) {
                // Release the lock, then surface the failure. Cancellation
                // resolves the pending read instead of rejecting it.
                await release(true);
                throw error;
            }
            if (result.done) {
                await release(false);
                return { done: true, value: undefined };
            }
            if (!isChunk(result.value)) {
                throw new TypeError(
                    `${functionName}: expected "${parameterPath}" to yield strings or Uint8Array values, but received ${describeReceived(result.value)}.`,
                );
            }
            return { done: false, value: result.value };
        },
        async return() {
            await release(true);
            return { done: true, value: undefined };
        },
    };
}

function isChunk(value: unknown): value is JsonStreamChunk {
    return typeof value === "string" || value instanceof Uint8Array;
}
