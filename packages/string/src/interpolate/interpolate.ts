import { isOptionsRecord, readEnum } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import type {
    InterpolateMissingType,
    InterpolateOptionsType,
    InterpolatePatternType,
} from "./interpolate.type.js";

const patterns = ["curly", "double-curly"] as const;
const missingModes = ["empty", "keep"] as const;

/** Settings after defaults and checks have been applied. */
type InterpolateSettingsType = {
    /** Placeholder style. */
    pattern: InterpolatePatternType;
    /** Missing-key policy. */
    missing: InterpolateMissingType;
    /** The caller's object. Only own properties are read, and it is not changed. */
    values: Record<string, unknown>;
};

/**
 * Replaces `{name}` or `{{name}}` placeholders with string values.
 *
 * A key is one or more ASCII letters, digits, or underscores. There is no
 * evaluation: the template is not parsed as code. A missing key becomes
 * an empty string, or stays as the placeholder when `missing` is `"keep"`.
 * Present values are stringified with `String`. The `values` object is
 * not changed.
 *
 * @returns The filled template, or `undefined` when `template` is not a string.
 * @throws {@link TypeError} When `values` is not a non-null object.
 * @throws {@link RangeError} When `pattern` or `missing` is not a known value.
 */
export function interpolate(
    options: InterpolateOptionsType,
): string | undefined {
    if (!isOptionsRecord(options)) return undefined;

    const settings = readInterpolateOptions(options);
    if (typeof options.template !== "string") return undefined;

    return fillTemplate({ template: options.template, settings });
}

/** @returns Checked pattern, missing policy, and values. */
function readInterpolateOptions(
    record: Record<string, unknown>,
): InterpolateSettingsType {
    return {
        pattern: readEnum({
            name: "pattern",
            value: record.pattern,
            allowed: patterns,
            fallback: "curly",
            functionName: "interpolate",
        }),
        missing: readEnum({
            name: "missing",
            value: record.missing,
            allowed: missingModes,
            fallback: "empty",
            functionName: "interpolate",
        }),
        values: readValues(record.values),
    };
}

/** @returns The same object when it can be read as a record. */
function readValues(value: unknown): Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError("interpolate", "values", "an object", value),
        );
    }

    return value as Record<string, unknown>;
}

/** @returns The template with placeholders replaced. */
function fillTemplate({
    template,
    settings,
}: {
    template: string;
    settings: InterpolateSettingsType;
}): string {
    const opener = settings.pattern === "double-curly" ? "{{" : "{";
    const closer = settings.pattern === "double-curly" ? "}}" : "}";
    let result = "";
    let index = 0;
    while (index < template.length) {
        const start = template.indexOf(opener, index);
        if (start === -1) {
            result += template.slice(index);
            break;
        }
        result += template.slice(index, start);
        const keyEnd = readKeyEnd({ template, start: start + opener.length });
        if (keyEnd === undefined || !template.startsWith(closer, keyEnd)) {
            result += opener;
            index = start + opener.length;
            continue;
        }

        const key = template.slice(start + opener.length, keyEnd);
        if (Object.hasOwn(settings.values, key)) {
            result += String(settings.values[key]);
        } else if (settings.missing === "keep") {
            result += template.slice(start, keyEnd + closer.length);
        }
        index = keyEnd + closer.length;
    }

    return result;
}

/** @returns The index after the key, or `undefined` when no key starts here. */
function readKeyEnd({
    template,
    start,
}: {
    template: string;
    start: number;
}): number | undefined {
    let index = start;
    while (index < template.length && isKeyCharacter(template.charAt(index))) {
        index += 1;
    }

    if (index === start) return undefined;

    return index;
}

/** @returns `true` for an ASCII letter, digit, or underscore. */
function isKeyCharacter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9") ||
        character === "_"
    );
}
