import { formatExpectedError } from "@sgx4u/internal";

/**
 * Throws when `value` is not a plain options object. An array is rejected,
 * because `typeof [] === "object"` and would otherwise be read as options.
 */
export function assertArgumentsObject(
    value: unknown,
    functionName: string,
): asserts value is object {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "argumentsObject",
                "an object",
                value,
            ),
        );
    }
}
