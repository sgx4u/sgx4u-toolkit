import { isIPv4, isIPv6 } from "@sgx4u/string";
import type {
    RedactionDetectorType,
    RedactionMatchType,
} from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

// A sentence-ending dot after an address is not part of it.
const IPv4Pattern =
    /(?<![A-Za-z0-9.])\d{1,3}(?:\.\d{1,3}){3}(?![A-Za-z0-9]|\.\d)/g;
// A run of hex digits, colons, and dots with two colons, at most 45
// characters, the longest IPv6 text with an IPv4 tail.
const IPv6Pattern =
    /(?<![A-Za-z0-9:.])(?=[0-9A-Fa-f.]{0,44}:[0-9A-Fa-f.]{0,44}:)[0-9A-Fa-f:.]{1,44}[0-9A-Fa-f:](?![A-Za-z0-9:]|\.[A-Za-z0-9])/g;

const IPv4Detector = createPatternDetector({
    entityType: "IP_ADDRESS",
    pattern: IPv4Pattern,
    maximumLength: 15,
    isValidMatch: isIPv4,
});

const IPv6Detector = createPatternDetector({
    entityType: "IP_ADDRESS",
    pattern: IPv6Pattern,
    maximumLength: 45,
    isValidMatch: isIPv6,
});

/**
 * Finds IPv4 and IPv6 addresses and confirms each with `isIPv4` or
 * `isIPv6` from `@sgx4u/string`.
 *
 * An IPv4 octet with a leading zero, an IPv6 zone such as `%eth0`, and a
 * CIDR suffix are not part of a match.
 */
export const IPAddressDetector: RedactionDetectorType = {
    entityType: "IP_ADDRESS",
    maximumLength: 45,
    find: (text) => findIPAddresses(text),
};

function findIPAddresses(text: string): RedactionMatchType[] {
    return [...IPv4Detector.find(text), ...IPv6Detector.find(text)];
}
