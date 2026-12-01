import { formatExpectedError } from "@sgx4u/internal";

import { readOptionsCall } from "../utils/read-call.util.js";
import type { HashAlgorithmType, IsHashOptionsType } from "./is-hash.type.js";

export type { HashAlgorithmType, IsHashOptionsType } from "./is-hash.type.js";

const hashLengthByAlgorithm: Readonly<Record<HashAlgorithmType, number>> = {
    md5: 32,
    sha1: 40,
    sha224: 56,
    sha256: 64,
    sha384: 96,
    sha512: 128,
    "sha3-256": 64,
    "sha3-512": 128,
};

const algorithmNames = Object.keys(hashLengthByAlgorithm);

/**
 * Reports whether `value` is a hexadecimal digest of `algorithm`.
 *
 * The check is the length and the hexadecimal alphabet only. It does not
 * hash an input. `algorithm` is required. A call that is not an options
 * object returns `false`. A non-string `value` returns `false`. The input
 * is not changed.
 *
 * @throws {@link TypeError} When `algorithm` is present and is not a string.
 * @throws {@link RangeError} When `algorithm` is missing or is not a known name.
 * @example
 * isHash({ value: "ab".repeat(16), algorithm: "md5" }); // true
 */
export function isHash(options: IsHashOptionsType): boolean;
/**
 * @param value - A bare string. A digest needs `algorithm`, so this returns `false`.
 * @returns `false`.
 */
export function isHash(value: string): boolean;
export function isHash(value: unknown): boolean {
    const resolved = readOptionsCall({
        options: value,
        readOptions: (record) => ({
            algorithm: readHashAlgorithm(record.algorithm),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return false;
    }

    const length = hashLengthByAlgorithm[resolved.options.algorithm];

    return new RegExp(`^[0-9A-Fa-f]{${length}}$`, "u").test(
        resolved.record.value,
    );
}

/**
 * Reads the required digest name.
 *
 * @throws {@link TypeError} When `value` is present and is not a string.
 * @throws {@link RangeError} When `value` is missing or is not a known name.
 */
function readHashAlgorithm(value: unknown): HashAlgorithmType {
    if (value === undefined) {
        throw new RangeError(
            formatExpectedError(
                "isHash",
                "algorithm",
                `one of ${algorithmNames.join(", ")}`,
                value,
            ),
        );
    }

    if (typeof value !== "string") {
        throw new TypeError(
            formatExpectedError("isHash", "algorithm", "a string", value),
        );
    }

    const normalized = value.toLowerCase();
    if (!Object.hasOwn(hashLengthByAlgorithm, normalized)) {
        throw new RangeError(
            formatExpectedError(
                "isHash",
                "algorithm",
                `one of ${algorithmNames.join(", ")}`,
                value,
            ),
        );
    }

    return normalized as HashAlgorithmType;
}
