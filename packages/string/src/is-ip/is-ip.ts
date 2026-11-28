import { describeReceived } from "../utils/describe-received.util.js";
import { matchesIPv4 } from "../is-ipv4/is-ipv4.js";
import { matchesIPv6 } from "../is-ipv6/is-ipv6.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IPVersionType, IsIPOptionsType } from "./is-ip.type.js";

export type { IPVersionType, IsIPOptionsType } from "./is-ip.type.js";

/**
 * Reports whether `value` is an IPv4 or IPv6 address.
 *
 * `version` defaults to `"any"`. `4` and `6` keep one family. IPv4 rejects
 * a leading zero. IPv6 allows one `::` and an IPv4 tail. A non-string
 * returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When `version` is not a number or a string.
 * @throws {@link RangeError} When `version` is not `4`, `6`, or `"any"`.
 */
export function isIP(value: unknown): boolean;
export function isIP(options: IsIPOptionsType): boolean;
export function isIP(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            version: readIPVersion(record.version),
        }),
    });
    if (resolved === undefined) return false;

    return matchesIP({
        value: resolved.value,
        version: resolved.options.version,
    });
}

/**
 * Reads the `version` option.
 *
 * @throws {@link TypeError} When `value` is present and is not a number or a string.
 * @throws {@link RangeError} When the version is not supported.
 */
function readIPVersion(value: unknown): IPVersionType {
    if (value === undefined || value === "any") return "any";
    if (value === 4 || value === 6) return value;
    if (typeof value === "number" || typeof value === "string") {
        throw new RangeError(
            `version must be 4, 6, or "any". Received ${describeReceived(value)}.`,
        );
    }

    throw new TypeError(
        `version must be a number or a string. Received ${describeReceived(value)}.`,
    );
}

/** Whether `value` matches `version`. */
function matchesIP({
    value,
    version,
}: {
    value: string;
    version: IPVersionType;
}): boolean {
    if (version === 4) return matchesIPv4(value);
    if (version === 6) return matchesIPv6(value);

    return matchesIPv4(value) || matchesIPv6(value);
}
