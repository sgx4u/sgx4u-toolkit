/** Import one name and a bundler can drop the rest. */

export { getPINCodeRegion } from "./get-pin-code-region/get-pin-code-region.js";
export type { PINCodeRegionType } from "./get-pin-code-region/get-pin-code-region.type.js";
export { isAadhaar } from "./is-aadhaar/is-aadhaar.js";
export { isGSTIN } from "./is-gstin/is-gstin.js";
export { isIFSC } from "./is-ifsc/is-ifsc.js";
export { isIndianMobileNumber } from "./is-indian-mobile-number/is-indian-mobile-number.js";
export { isPAN } from "./is-pan/is-pan.js";
export { isPINCode } from "./is-pin-code/is-pin-code.js";
export { isUPIID } from "./is-upi-id/is-upi-id.js";
export { maskAadhaar } from "./mask-aadhaar/mask-aadhaar.js";
export { maskPAN } from "./mask-pan/mask-pan.js";
export { normalizeIndianMobileNumber } from "./normalize-indian-mobile-number/normalize-indian-mobile-number.js";
export { parseGSTIN } from "./parse-gstin/parse-gstin.js";
export type { ParsedGSTINType } from "./parse-gstin/parse-gstin.type.js";
export { parseIFSC } from "./parse-ifsc/parse-ifsc.js";
export type { ParsedIFSCType } from "./parse-ifsc/parse-ifsc.type.js";
export { parsePAN } from "./parse-pan/parse-pan.js";
export type {
    PANHolderType,
    PANHolderTypeCode,
    ParsedPANType,
} from "./parse-pan/parse-pan.type.js";
