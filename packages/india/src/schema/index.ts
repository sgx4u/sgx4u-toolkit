/**
 * Public entry for `@sgx4u/india/schema`.
 *
 * Standard Schema v1 validators. The root entry does not import this module.
 */
export { aadhaarSchema } from "../aadhaar-schema/aadhaar-schema.js";
export { GSTINSchema } from "../gstin-schema/gstin-schema.js";
export { IFSCSchema } from "../ifsc-schema/ifsc-schema.js";
export { indianMobileNumberSchema } from "../indian-mobile-number-schema/indian-mobile-number-schema.js";
export { PANSchema } from "../pan-schema/pan-schema.js";
export { PINCodeSchema } from "../pin-code-schema/pin-code-schema.js";
export type { StandardSchemaV1 } from "./standard-schema.type.js";
export { UPIIDSchema } from "../upi-id-schema/upi-id-schema.js";
