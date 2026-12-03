import type { PinCodeRegionType } from "./get-pin-code-region.type.js";
import { readPinCode } from "../utils/read-pin-code.util.js";

// India Post's own PIN page, checked 30 Nov 2026:
// https://uat.indiapost.gov.in/MBE/Pages/Content/Pincode.aspx
// The page still says Uttaranchal, Orissa, and Jammu & Kashmir.
const pinCodeCircleRanges: readonly (readonly [number, number, string])[] = [
    [11, 11, "Delhi"],
    [12, 13, "Haryana"],
    [14, 16, "Punjab"],
    [17, 17, "Himachal Pradesh"],
    [18, 19, "Jammu & Kashmir"],
    [20, 28, "Uttar Pradesh and Uttaranchal"],
    [30, 34, "Rajasthan"],
    [36, 39, "Gujarat"],
    [40, 44, "Maharashtra"],
    [45, 49, "Madhya Pradesh and Chhattisgarh"],
    [50, 53, "Andhra Pradesh"],
    [56, 59, "Karnataka"],
    [60, 64, "Tamil Nadu"],
    [67, 69, "Kerala"],
    [70, 74, "West Bengal"],
    [75, 77, "Orissa"],
    [78, 78, "Assam"],
    [79, 79, "North Eastern"],
    [80, 85, "Bihar and Jharkhand"],
    [90, 99, "Army Postal Service"],
];

/**
 * Reads the India Post region and postal circle of a PIN code.
 *
 * The region comes from the first digit. The circle comes from the first
 * two digits of the table on India Post's PIN page. There is no per-office
 * data. An invalid PIN returns `undefined`. The function never throws.
 *
 * @returns `undefined` when `value` is not a PIN code. `circle` is `undefined` when the first two digits are not in the circle table.
 * @example
 * getPinCodeRegion("110001"); // { region: "Northern", circle: "Delhi" }
 */
export function getPinCodeRegion(
    value: unknown,
): PinCodeRegionType | undefined {
    const pinCode = readPinCode(value);
    if (pinCode === undefined) return undefined;

    const prefix = Number(pinCode.slice(0, 2));
    let circle: string | undefined;
    for (const [start, end, name] of pinCodeCircleRanges) {
        if (prefix >= start && prefix <= end) {
            circle = name;
            break;
        }
    }

    return {
        region: regionForFirstDigit(pinCode.charAt(0)),
        circle,
    };
}

/**
 * `readPinCode` has already rejected a first digit of `0`.
 */
function regionForFirstDigit(digit: string): string {
    if (digit === "1" || digit === "2") return "Northern";
    if (digit === "3" || digit === "4") return "Western";
    if (digit === "5" || digit === "6") return "Southern";
    if (digit === "7" || digit === "8") return "Eastern";
    return "Army Postal Service";
}
