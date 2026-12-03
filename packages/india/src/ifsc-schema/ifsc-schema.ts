import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readIfsc } from "../utils/read-ifsc.util.js";

/**
 * Standard Schema v1 validator for an IFSC.
 *
 * `validate` returns the uppercase 11-character IFSC. It does not throw.
 *
 * @example
 * IfscSchema["~standard"].validate("abcd0123456").value; // "ABCD0123456"
 */
export const IfscSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(
        (value) => readIfsc(value)?.ifsc,
        "Expected a valid IFSC.",
    );
