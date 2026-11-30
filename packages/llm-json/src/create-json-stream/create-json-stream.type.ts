import type { DeepPartial } from "../types/deep-partial.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import type { JSONStreamSource } from "../utils/open-json-source.util.js";

/** When a stream read yields an update. */
export type JSONStreamEmitMode = "changes" | "every-chunk";

/**
 * Options for `createJSONStream`.
 */
export interface CreateJSONStreamOptions<Output> {
    /**
     * Standard Schema checked once, when the value is complete.
     *
     * The complete update is held until the stream ends and then yielded
     * once, with the validated value or the issues. An incomplete stream is
     * not validated.
     *
     * @defaultValue omitted
     */
    schema?: StandardSchemaV1<unknown, Output>;

    /**
     * `"changes"` yields when the parsed value or `complete` changes.
     * `"every-chunk"` also yields after a chunk that did not change it.
     *
     * @defaultValue "changes"
     */
    emit?: JSONStreamEmitMode;

    /**
     * Deepest container nesting that is still parsed.
     *
     * @defaultValue 512
     */
    maximumDepth?: number;
}

/**
 * One update from a JSON stream.
 *
 * `issues` is present on the last update when a schema was given and the
 * value is complete.
 */
export interface JSONStreamUpdate<Output> {
    /** The value so far. A pending number is not included. */
    value: DeepPartial<Output>;

    /** True once the stream held one whole JSON value. */
    complete: boolean;

    /** Schema issues. Present only on the final complete update. */
    issues?: readonly StandardSchemaV1.Issue[];
}

/** A reader bound to the options from `createJSONStream`. */
export interface JSONStream<Output> {
    /**
     * Reads `source` and yields parsed updates.
     *
     * Cancelling the iteration releases the reader.
     */
    read(source: JSONStreamSource): AsyncIterable<JSONStreamUpdate<Output>>;
}
