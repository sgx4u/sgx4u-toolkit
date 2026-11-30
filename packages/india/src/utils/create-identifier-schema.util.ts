import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";

/**
 * Builds a synchronous Standard Schema v1 object.
 *
 * `validate` returns `{ value }` with the normalized string, or one issue.
 * It does not throw.
 */
export function createIdentifierSchema(
    readNormalized: (value: unknown) => string | undefined,
    message: string,
): StandardSchemaV1<unknown, string> {
    return {
        "~standard": {
            version: 1,
            vendor: "sgx4u",
            validate(value: unknown) {
                const normalized = readNormalized(value);
                if (normalized === undefined) {
                    return { issues: [{ message }] };
                }
                return { value: normalized };
            },
        },
    };
}
