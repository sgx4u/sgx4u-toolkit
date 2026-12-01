import { readBoolean } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import type { UUIDVersionType } from "../types/string-unit.type.js";
import type { IsUUIDOptionsType } from "./is-uuid.type.js";

export type { IsUUIDOptionsType, UUIDVersionType } from "./is-uuid.type.js";

const nilUuid = "00000000-0000-0000-0000-000000000000";
const maxUuid = "ffffffff-ffff-ffff-ffff-ffffffffffff";
const uuidExpression =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;
const urnPrefix = "urn:uuid:";

/** Resolved UUID options after defaults are applied. */
type UUIDCheckOptionsType = {
    /** Version selector, including `"any"`, `"nil"`, and `"max"`. */
    version: UUIDVersionType;
    /** Whether `urn:uuid:` may appear in front of the identifier. */
    allowURN: boolean;
};

/**
 * Reports whether `value` is an RFC 9562 UUID.
 *
 * The text form is 8-4-4-4-12 hexadecimal digits with hyphens. `"any"`
 * accepts versions 1 through 8 when the variant nibble is `8`, `9`, `a`,
 * or `b`, and also accepts the nil UUID and the max UUID. A version
 * number checks that nibble. `"nil"` and `"max"` check those exact
 * values. Braces are rejected. A non-string returns `false`. The input
 * is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `version` is not 1 through 8, `"any"`, `"nil"`, or `"max"`. Version `0` throws.
 */
export function isUUID(value: unknown): boolean;
export function isUUID(options: IsUUIDOptionsType): boolean;
export function isUUID(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readUUIDOptions,
    });
    if (resolved === undefined) return false;

    return matchesUUID({ value: resolved.value, options: resolved.options });
}

/**
 * Reads UUID options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `version` is not a supported value.
 */
function readUUIDOptions(
    record: Record<string, unknown>,
): UUIDCheckOptionsType {
    return {
        version: readUUIDVersion(record.version),
        allowURN: readBoolean({
            name: "allowURN",
            value: record.allowURN,
            fallback: false,
            functionName: "isUUID",
        }),
    };
}

/**
 * Reads the `version` option.
 *
 * @throws {@link TypeError} When `value` is present and is not a number or a string.
 * @throws {@link RangeError} When the version is not supported. `0` and `9` throw.
 */
function readUUIDVersion(value: unknown): UUIDVersionType {
    if (value === undefined || value === "any") return "any";
    if (value === "nil" || value === "max") return value;
    if (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 8
    ) {
        return value as UUIDVersionType;
    }

    if (typeof value === "number" || typeof value === "string") {
        throw new RangeError(
            formatExpectedError(
                "isUUID",
                "version",
                '1 through 8, "any", "nil", or "max"',
                value,
            ),
        );
    }

    throw new TypeError(
        formatExpectedError("isUUID", "version", "a number or a string", value),
    );
}

/**
 * Whether `value` is a UUID for `options`.
 *
 * @param options - Version and URN flag.
 */
function matchesUUID({
    value,
    options,
}: {
    value: string;
    options: UUIDCheckOptionsType;
}): boolean {
    const identifier = stripUUIDPrefix({ value, allowURN: options.allowURN });
    if (identifier === undefined) return false;

    const normalized = identifier.toLowerCase();
    if (!uuidExpression.test(normalized)) return false;
    if (options.version === "nil") return normalized === nilUuid;
    if (options.version === "max") return normalized === maxUuid;
    if (options.version === "any") {
        if (normalized === nilUuid || normalized === maxUuid) return true;

        return (
            hasVersion({ identifier: normalized, version: undefined }) &&
            hasVariant(normalized)
        );
    }

    return (
        hasVersion({ identifier: normalized, version: options.version }) &&
        hasVariant(normalized)
    );
}

/**
 * Removes an optional `urn:uuid:` prefix.
 *
 * @param allowURN - Whether the prefix is accepted.
 * @returns The identifier, or `undefined` when a prefix is present and forbidden.
 */
function stripUUIDPrefix({
    value,
    allowURN,
}: {
    value: string;
    allowURN: boolean;
}): string | undefined {
    if (value.toLowerCase().startsWith(urnPrefix)) {
        if (!allowURN) return undefined;

        return value.slice(urnPrefix.length);
    }

    return value;
}

/**
 * Whether the version nibble matches.
 *
 * @param version - The required nibble, or `undefined` to allow 1 through 8.
 */
function hasVersion({
    identifier,
    version,
}: {
    identifier: string;
    version: number | undefined;
}): boolean {
    const nibble = identifier.charAt(14);
    if (version === undefined) return nibble >= "1" && nibble <= "8";

    return nibble === String(version);
}

/** Whether the variant nibble is the RFC 9562 value `8`, `9`, `a`, or `b`. */
function hasVariant(identifier: string): boolean {
    const nibble = identifier.charAt(19);
    return nibble === "8" || nibble === "9" || nibble === "a" || nibble === "b";
}
