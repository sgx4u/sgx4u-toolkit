import type { StandardSchemaV1 } from "../schema/standard-schema.type.js";
import { createIdentifierSchema } from "../utils/create-identifier-schema.util.js";
import { readIndianMobileNumber } from "../utils/read-indian-mobile-number.util.js";

/**
 * Standard Schema v1 validator for an Indian mobile number.
 *
 * `validate` returns `+91` and ten digits, the same string as
 * `normalizeIndianMobileNumber`. It does not throw.
 *
 * @example
 * indianMobileNumberSchema["~standard"].validate("09876543210").value; // "+919876543210"
 */
export const indianMobileNumberSchema: StandardSchemaV1<unknown, string> =
    createIdentifierSchema(
        readIndianMobileNumber,
        "Expected a valid Indian mobile number.",
    );
