import { defaultMaximumDepth } from "../constants/default-maximum-depth.constants.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import { describeReceived } from "./describe-received.util.js";

/** Reads `maximumDepth`, or the package default when the field is omitted. */
export function assertMaximumDepth(maximumDepth: unknown): number {
    if (maximumDepth === undefined) return defaultMaximumDepth;
    if (typeof maximumDepth !== "number") {
        throw new TypeError(
            `maximumDepth must be an integer greater than or equal to 1. Received ${describeReceived(maximumDepth)}.`,
        );
    }
    if (!Number.isInteger(maximumDepth) || maximumDepth < 1) {
        throw new RangeError(
            `maximumDepth must be an integer greater than or equal to 1. Received ${describeReceived(maximumDepth)}.`,
        );
    }
    return maximumDepth;
}

/** Reads `truncatedNumber`, or `"drop"` when the field is omitted. */
export function assertTruncatedNumber(
    truncatedNumber: unknown,
): "drop" | "keep" {
    if (truncatedNumber === undefined) return "drop";
    if (truncatedNumber !== "drop" && truncatedNumber !== "keep") {
        throw new TypeError(
            `truncatedNumber must be "drop" or "keep". Received ${describeReceived(truncatedNumber)}.`,
        );
    }
    return truncatedNumber;
}

/** Throws when `text` is not a string. */
export function assertText(text: unknown): asserts text is string {
    if (typeof text !== "string") {
        throw new TypeError(
            `text must be a string. Received ${describeReceived(text)}.`,
        );
    }
}

/** Throws when an options argument is present and is not a plain object. */
export function assertOptionsObject(
    options: unknown,
    parameterName: string,
): void {
    if (options === undefined) return;
    if (
        typeof options !== "object" ||
        options === null ||
        Array.isArray(options)
    ) {
        throw new TypeError(
            `${parameterName} must be an object. Received ${describeReceived(options)}.`,
        );
    }
}

/** Throws when `value` is present and is not a boolean. */
export function assertBooleanOption(
    value: unknown,
    parameterName: string,
): void {
    if (value === undefined) return;
    if (typeof value !== "boolean") {
        throw new TypeError(
            `${parameterName} must be a boolean. Received ${describeReceived(value)}.`,
        );
    }
}

/** Throws when `schema` is present and is not a Standard Schema object. */
export function assertSchema(schema: unknown): void {
    if (schema === undefined) return;
    if (typeof schema !== "object" || schema === null) {
        throw new TypeError(
            `schema must be a Standard Schema. Received ${describeReceived(schema)}.`,
        );
    }
    const standard = (schema as { "~standard"?: { validate?: unknown } })[
        "~standard"
    ];
    if (typeof standard?.validate !== "function") {
        throw new TypeError(
            `schema must be a Standard Schema. Received ${describeReceived(schema)}.`,
        );
    }
}

/** Runs Standard Schema validation. A thrown error from `validate` propagates. */
export async function validateWithSchema(
    schema: StandardSchemaV1<unknown, unknown>,
    value: unknown,
): Promise<
    | { ok: true; value: unknown }
    | { ok: false; issues: readonly StandardSchemaV1.Issue[] }
> {
    const result = await schema["~standard"].validate(value);
    if (result.issues !== undefined) {
        return { ok: false, issues: result.issues };
    }
    return { ok: true, value: result.value };
}
