import { readBoolean } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsFQDNOptionsType } from "./is-fqdn.type.js";

export type { IsFQDNOptionsType } from "./is-fqdn.type.js";

/** Resolved FQDN options after defaults are applied. */
type FQDNCheckOptionsType = {
    /** Whether a dotted top-level label is required. */
    requireTopLevelDomain: boolean;
    /** Whether `_` may appear in a label. */
    allowUnderscore: boolean;
    /** Whether a leading `*.` label is accepted. */
    allowWildcard: boolean;
};

const ordinaryLabelExpression = /^[\p{L}0-9](?:[\p{L}0-9-]{0,61}[\p{L}0-9])?$/u;
const underscoreLabelExpression =
    /^[\p{L}0-9_](?:[\p{L}0-9_-]{0,61}[\p{L}0-9_])?$/u;

/**
 * Reports whether `value` is a hostname, not a full URL.
 *
 * Labels are at most 63 characters and the whole name is at most 253.
 * A scheme, path, port, space, or at-sign is rejected. The default rules
 * require a top-level label and reject underscores and wildcards. A
 * non-string returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When an option is present and is not a boolean.
 */
export function isFQDN(value: unknown): boolean;
export function isFQDN(options: IsFQDNOptionsType): boolean;
export function isFQDN(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readFQDNOptions,
    });
    if (resolved === undefined) return false;

    return matchesFQDN({ value: resolved.value, options: resolved.options });
}

/**
 * Reads FQDN options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When a flag is present and is not a boolean.
 */
function readFQDNOptions(
    record: Record<string, unknown>,
): FQDNCheckOptionsType {
    return {
        requireTopLevelDomain: readBoolean({
            name: "requireTopLevelDomain",
            value: record.requireTopLevelDomain,
            fallback: true,
            functionName: "isFQDN",
        }),
        allowUnderscore: readBoolean({
            name: "allowUnderscore",
            value: record.allowUnderscore,
            fallback: false,
            functionName: "isFQDN",
        }),
        allowWildcard: readBoolean({
            name: "allowWildcard",
            value: record.allowWildcard,
            fallback: false,
            functionName: "isFQDN",
        }),
    };
}

/**
 * Whether `value` is a hostname for `options`.
 *
 * @param options - Flags with defaults applied.
 */
function matchesFQDN({
    value,
    options,
}: {
    value: string;
    options: FQDNCheckOptionsType;
}): boolean {
    if (value.length === 0 || value.length > 253) return false;
    if (/[\s/\\?#@:[\]]/u.test(value)) return false;

    let hostname = value;
    if (hostname.startsWith("*.")) {
        if (!options.allowWildcard) return false;

        hostname = hostname.slice(2);
    }

    if (hostname.includes("*")) return false;
    if (
        hostname.length === 0 ||
        hostname.startsWith(".") ||
        hostname.endsWith(".") ||
        hostname.includes("..")
    ) {
        return false;
    }

    const labels = hostname.split(".");
    if (options.requireTopLevelDomain && labels.length < 2) return false;

    const labelExpression = options.allowUnderscore
        ? underscoreLabelExpression
        : ordinaryLabelExpression;
    for (let index = 0; index < labels.length; index += 1) {
        const label = labels[index] as string;
        const isLast = index === labels.length - 1;
        if (isLast && options.requireTopLevelDomain) {
            if (!isTopLevelLabel(label)) return false;

            continue;
        }

        if (!labelExpression.test(label)) return false;
    }

    return true;
}

/** Whether `label` can be a top-level domain. */
function isTopLevelLabel(label: string): boolean {
    if (/^\p{L}{2,63}$/u.test(label)) return true;

    return /^xn--[\p{L}0-9-]{2,59}$/iu.test(label);
}
