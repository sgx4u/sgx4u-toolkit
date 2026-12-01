import { readBoolean } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsSemVerOptionsType } from "./is-sem-ver.type.js";

export type { IsSemVerOptionsType } from "./is-sem-ver.type.js";

const semverBody =
    "(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)" +
    "(?:-((?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*)" +
    "(?:\\.(?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*))*))?" +
    "(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?";
const semverExpression = new RegExp(`^${semverBody}$`, "u");
const prefixedExpression = new RegExp(`^[vV]${semverBody}$`, "u");

/**
 * Reports whether `value` is a Semantic Versioning 2.0.0 version.
 *
 * Major, minor, and patch are numeric identifiers without leading zeros.
 * A pre-release and a build suffix are optional. A leading `v` is rejected
 * unless `allowPrefixV` is true. A non-string returns `false`. The input
 * is not changed.
 *
 * @throws {@link TypeError} When `allowPrefixV` is present and is not a boolean.
 */
export function isSemVer(value: unknown): boolean;
export function isSemVer(options: IsSemVerOptionsType): boolean;
export function isSemVer(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            allowPrefixV: readBoolean({
                name: "allowPrefixV",
                value: record.allowPrefixV,
                fallback: false,
                functionName: "isSemVer",
            }),
        }),
    });
    if (resolved === undefined) return false;

    if (!resolved.options.allowPrefixV) {
        return semverExpression.test(resolved.value);
    }

    return (
        semverExpression.test(resolved.value) ||
        prefixedExpression.test(resolved.value)
    );
}
