import { defaultMaximumDepth } from "../constants/default-maximum-depth.constants.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import { formatExpectedError } from "@sgx4u/internal";

/** Reads `maximumDepth`, or the package default when the field is omitted. */
export function assertMaximumDepth(
    maximumDepth: unknown,
    functionName: string,
    parameterPath: string,
): number {
    if (maximumDepth === undefined) return defaultMaximumDepth;
    if (typeof maximumDepth !== "number") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "an integer greater than or equal to 1",
                maximumDepth,
            ),
        );
    }
    if (!Number.isInteger(maximumDepth) || maximumDepth < 1) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "an integer greater than or equal to 1",
                maximumDepth,
            ),
        );
    }
    return maximumDepth;
}

/** Reads `truncatedNumber`, or `"drop"` when the field is omitted. */
export function assertTruncatedNumber(
    truncatedNumber: unknown,
    functionName: string,
    parameterPath: string,
): "drop" | "keep" {
    if (truncatedNumber === undefined) return "drop";
    if (truncatedNumber !== "drop" && truncatedNumber !== "keep") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                '"drop" or "keep"',
                truncatedNumber,
            ),
        );
    }
    return truncatedNumber;
}

/** Throws when `text` is not a string. */
export function assertText(
    text: unknown,
    functionName: string,
    parameterPath: string,
): asserts text is string {
    if (typeof text !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, parameterPath, "a string", text),
        );
    }
}

/** Throws when an options argument is present and is not a plain object. */
export function assertOptionsObject(
    options: unknown,
    functionName: string,
    parameterPath: string,
): void {
    if (options === undefined) return;
    if (
        typeof options !== "object" ||
        options === null ||
        Array.isArray(options)
    ) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "an object",
                options,
            ),
        );
    }
}

/** Throws when `value` is present and is not a boolean. */
export function assertBooleanOption(
    value: unknown,
    functionName: string,
    parameterPath: string,
): void {
    if (value === undefined) return;
    if (typeof value !== "boolean") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "a boolean",
                value,
            ),
        );
    }
}

/** Throws when `schema` is present and is not a Standard Schema object. */
export function assertSchema(
    schema: unknown,
    functionName: string,
    parameterPath: string,
): void {
    if (schema === undefined) return;
    // ArkType schemas are callable, so a function can carry `~standard` too.
    if (
        (typeof schema !== "object" && typeof schema !== "function") ||
        schema === null
    ) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "a Standard Schema",
                schema,
            ),
        );
    }
    const standard = (schema as { "~standard"?: { validate?: unknown } })[
        "~standard"
    ];
    if (typeof standard?.validate !== "function") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                parameterPath,
                "a Standard Schema",
                schema,
            ),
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
