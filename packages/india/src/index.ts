/** Import one name and a bundler can drop the rest. */

export { getPinCodeRegion } from "./get-pin-code-region/get-pin-code-region.js";
export type { PinCodeRegionType } from "./get-pin-code-region/get-pin-code-region.type.js";
export { isAadhaar } from "./is-aadhaar/is-aadhaar.js";
export { isGstin } from "./is-gstin/is-gstin.js";
export { isIfsc } from "./is-ifsc/is-ifsc.js";
export { isIndianMobileNumber } from "./is-indian-mobile-number/is-indian-mobile-number.js";
export { isPan } from "./is-pan/is-pan.js";
export { isPinCode } from "./is-pin-code/is-pin-code.js";
export { isUpiId } from "./is-upi-id/is-upi-id.js";
export { maskAadhaar } from "./mask-aadhaar/mask-aadhaar.js";
export { maskPan } from "./mask-pan/mask-pan.js";
export { normalizeIndianMobileNumber } from "./normalize-indian-mobile-number/normalize-indian-mobile-number.js";
export { parseGstin } from "./parse-gstin/parse-gstin.js";
export type { ParsedGstinType } from "./parse-gstin/parse-gstin.type.js";
export { parseIfsc } from "./parse-ifsc/parse-ifsc.js";
export type { ParsedIfscType } from "./parse-ifsc/parse-ifsc.type.js";
export { parsePan } from "./parse-pan/parse-pan.js";
export type {
    PanHolderType,
    PanHolderTypeCode,
    ParsedPanType,
} from "./parse-pan/parse-pan.type.js";
