import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readPINCode } from "../utils/read-pin-code.util.js";

/**
 * Standard Schema v1 validator for an Indian PIN code.
 *
 * `validate` returns the six digits, with the optional space removed. It
 * does not throw.
 *
 * @example
 * PINCodeSchema["~standard"].validate("700 001").value; // "700001"
 */
export const PINCodeSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(readPINCode, "Expected a valid PIN code.");
