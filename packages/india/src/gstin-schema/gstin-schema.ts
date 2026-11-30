import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readGSTIN } from "../utils/read-gstin.util.js";

/**
 * Standard Schema v1 validator for a GSTIN.
 *
 * `validate` returns the uppercase 15-character GSTIN. It does not throw.
 *
 * @example
 * GSTINSchema["~standard"].validate("27abcpd1234f1zc").value; // "27ABCPD1234F1ZC"
 */
export const GSTINSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(
        (value) => readGSTIN(value)?.GSTIN,
        "Expected a valid GSTIN.",
    );
