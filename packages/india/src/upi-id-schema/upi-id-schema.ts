import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readUpiId } from "../utils/read-upi-id.util.js";

/**
 * Standard Schema v1 validator for a UPI ID.
 *
 * `validate` returns the trimmed ID and keeps the caller's letter case.
 * The check is the same lenient shape as `isUpiId`. It does not throw.
 *
 * @example
 * UpiIdSchema["~standard"].validate(" sample.user@oksbi ").value; // "sample.user@oksbi"
 */
export const UpiIdSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(readUpiId, "Expected a valid UPI ID.");
