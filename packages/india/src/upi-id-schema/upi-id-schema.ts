import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readUPIID } from "../utils/read-upi-id.util.js";

/**
 * Standard Schema v1 validator for a UPI ID.
 *
 * `validate` returns the trimmed ID and keeps the caller's letter case.
 * The check is the same lenient shape as `isUPIID`. It does not throw.
 *
 * @example
 * UPIIDSchema["~standard"].validate(" sample.user@oksbi ").value; // "sample.user@oksbi"
 */
export const UPIIDSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(readUPIID, "Expected a valid UPI ID.");
