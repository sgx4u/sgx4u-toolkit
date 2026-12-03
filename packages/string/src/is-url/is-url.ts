import { matchesIPv4 } from "../is-ipv4/is-ipv4.js";
import { matchesIPv6 } from "../is-ipv6/is-ipv6.js";
import { readBoolean } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import type { IsURLOptionsType } from "./is-url.type.js";

export type { IsURLOptionsType } from "./is-url.type.js";

/** Resolved URL options after defaults are applied. */
type URLCheckOptionsType = {
    /** Protocol names without a trailing colon. */
    protocols: readonly string[];
    /** Whether the input must already contain a protocol. */
    requireProtocol: boolean;
    /** Whether a dotted top-level label is required. */
    requireTopLevelDomain: boolean;
    /** Whether `localhost` is accepted. */
    allowLocalhost: boolean;
    /** Whether a username or password is accepted. */
    allowCredentials: boolean;
    /** Whether an IP hostname is accepted. */
    allowIP: boolean;
};

/**
 * Reports whether `value` is a URL the platform parser accepts.
 *
 * Parsing uses `URL.canParse` and `new URL`. The default protocols are
 * `http` and `https`, a protocol is required, a top-level domain is
 * required, and localhost, IP hosts, and credentials are rejected. When
 * `requireProtocol` is false, a value that does not parse is tried again
 * with `https://` in front, and the protocol allow-list is applied to the
 * URL that parsed. A non-string returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type, including a `protocols` value that is not an array of strings.
 * @throws {@link RangeError} When a protocol name is empty.
 * @example
 * isURL("https://example.com/path"); // true
 */
export function isURL(value: unknown): boolean;
export function isURL(options: IsURLOptionsType): boolean;
export function isURL(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readURLOptions,
    });
    if (resolved === undefined) return false;

    return matchesURL({ value: resolved.value, options: resolved.options });
}

/**
 * Reads URL options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When a protocol name is empty.
 */
function readURLOptions(record: Record<string, unknown>): URLCheckOptionsType {
    return {
        protocols: readProtocols(record.protocols),
        requireProtocol: readBoolean({
            name: "requireProtocol",
            value: record.requireProtocol,
            fallback: true,
            functionName: "isURL",
        }),
        requireTopLevelDomain: readBoolean({
            name: "requireTopLevelDomain",
            value: record.requireTopLevelDomain,
            fallback: true,
            functionName: "isURL",
        }),
        allowLocalhost: readBoolean({
            name: "allowLocalhost",
            value: record.allowLocalhost,
            fallback: false,
            functionName: "isURL",
        }),
        allowCredentials: readBoolean({
            name: "allowCredentials",
            value: record.allowCredentials,
            fallback: false,
            functionName: "isURL",
        }),
        allowIP: readBoolean({
            name: "allowIP",
            value: record.allowIP,
            fallback: false,
            functionName: "isURL",
        }),
    };
}

/**
 * Whether `value` parses as an allowed URL.
 *
 * @param options - Flags with defaults applied.
 */
function matchesURL({
    value,
    options,
}: {
    value: string;
    options: URLCheckOptionsType;
}): boolean {
    const parsed = parseURL({
        value,
        requireProtocol: options.requireProtocol,
    });
    if (parsed === undefined) return false;
    if (!options.protocols.includes(protocolName(parsed.protocol))) {
        return false;
    }

    if (
        !options.allowCredentials &&
        (parsed.username.length > 0 || parsed.password.length > 0)
    ) {
        return false;
    }

    return matchesURLHost({ hostname: parsed.hostname, options });
}

/**
 * Reads the protocol allow-list.
 *
 * @throws {@link TypeError} When `value` is present and is not an array of strings.
 * @throws {@link RangeError} When a name is empty.
 */
function readProtocols(value: unknown): readonly string[] {
    if (value === undefined) return ["http", "https"];
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "isURL",
                "protocols",
                "an array of strings",
                value,
            ),
        );
    }

    const protocols: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
        const entry = value[index];
        if (typeof entry !== "string") {
            throw new TypeError(
                formatExpectedError(
                    "isURL",
                    `protocols[${index}]`,
                    "a string",
                    entry,
                ),
            );
        }

        const name = protocolName(entry);
        if (name.length === 0) {
            throw new RangeError(
                formatExpectedError(
                    "isURL",
                    `protocols[${index}]`,
                    "a protocol name",
                    entry,
                ),
            );
        }

        protocols.push(name);
    }

    return protocols;
}

/**
 * Parses `value`, optionally retrying with an `https://` prefix.
 *
 * @param requireProtocol - When `true`, the `https://` retry is skipped.
 * @returns The parsed URL, or `undefined` when neither attempt parses.
 */
function parseURL({
    value,
    requireProtocol,
}: {
    value: string;
    requireProtocol: boolean;
}): URL | undefined {
    if (URL.canParse(value)) return new URL(value);
    if (!requireProtocol && URL.canParse(`https://${value}`)) {
        return new URL(`https://${value}`);
    }

    return undefined;
}

/**
 * Lowercases a protocol and removes one trailing colon.
 *
 * @param protocol - A protocol name, with or without a colon.
 */
function protocolName(protocol: string): string {
    const lower = protocol.toLowerCase();
    return lower.endsWith(":") ? lower.slice(0, -1) : lower;
}

/**
 * Whether the hostname is allowed.
 *
 * @param hostname - IPv6 keeps its brackets.
 * @param options - Host flags.
 */
function matchesURLHost({
    hostname,
    options,
}: {
    hostname: string;
    options: URLCheckOptionsType;
}): boolean {
    if (hostname.length === 0) return false;

    const unbracketed =
        hostname.startsWith("[") && hostname.endsWith("]")
            ? hostname.slice(1, -1)
            : hostname;
    if (matchesIPv4(unbracketed) || matchesIPv6(unbracketed)) {
        return options.allowIP;
    }

    if (unbracketed.toLowerCase() === "localhost") {
        return options.allowLocalhost;
    }

    if (!options.requireTopLevelDomain) return true;

    return hasTopLevelDomain(unbracketed);
}

/**
 * Whether `hostname` has a dot and a top-level label.
 *
 * A trailing dot is ignored. The last label may be letters or a punycode
 * label, because the URL parser rewrites international names to punycode.
 *
 * @param hostname - A hostname without brackets.
 */
function hasTopLevelDomain(hostname: string): boolean {
    const trimmed = hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
    const labels = trimmed.split(".");
    if (labels.length < 2 || labels.some((label) => label.length === 0)) {
        return false;
    }

    const topLevel = labels[labels.length - 1] as string;
    if (/^\p{L}{2,63}$/u.test(topLevel)) return true;

    return /^xn--[a-z0-9-]{2,59}$/iu.test(topLevel);
}
