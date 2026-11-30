import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readPAN } from "../utils/read-pan.util.js";

/**
 * Standard Schema v1 validator for a PAN.
 *
 * `validate` returns the uppercase `AAAAA9999A` form. It does not throw.
 *
 * @example
 * PANSchema["~standard"].validate("abcpd1234f").value; // "ABCPD1234F"
 */
export const PANSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(
        (value) => readPAN(value)?.PAN,
        "Expected a valid PAN.",
    );
