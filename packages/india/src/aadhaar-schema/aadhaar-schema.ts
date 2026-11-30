import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readAadhaar } from "../utils/read-aadhaar.util.js";

/**
 * Standard Schema v1 validator for an Aadhaar number.
 *
 * `validate` returns the 12 digits, without spaces or hyphens. It does
 * not throw.
 *
 * @example
 * aadhaarSchema["~standard"].validate("2341 2341 2346").value; // "234123412346"
 */
export const aadhaarSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(readAadhaar, "Expected a valid Aadhaar number.");
