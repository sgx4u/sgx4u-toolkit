import { circularMarker } from "../constants/object-options.constants.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { readChoice } from "../utils/describe-received.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isObjectLikeValue, valueTag } from "../utils/value-kind.util.js";
import type {
    StringifyCircularType,
    StringifyJSONArgumentsType,
} from "./stringify-json.type.js";

const stringifyFields = ["value", "space", "stable", "circular"] as const;

const stringifyCircularValues: readonly StringifyCircularType[] = [
    "throw",
    "skip",
    "replace",
];

type JSONWriteType = {
    circular: StringifyCircularType;
    gap: string;
    stable: boolean;
};

type ResolvedStringifyType = {
    circular: unknown;
    space: unknown;
    stable: boolean;
    value: unknown;
};

/**
 * Stringifies a value with `JSON.stringify` rules.
 *
 * Pass a value, or `{ value, space, stable, circular }`. `undefined`, a
 * function, a symbol, or a bigint at the root returns `undefined`. Nested
 * bigints still throw `TypeError`. `stable` sorts object keys by UTF-16 code
 * unit order. A cycle throws `RangeError` unless `circular` says otherwise.
 *
 * @returns JSON text, or `undefined` when the root has no JSON form.
 */
/**
 * @throws {@link RangeError} When `circular` is not `"throw"`, `"skip"`, or `"replace"`, or when a cycle is rejected.
 * @throws {@link TypeError} When a nested bigint is serialized.
 */
export function stringifyJSON(
    stringifyJSONArguments: StringifyJSONArgumentsType,
): string | undefined;
export function stringifyJSON(value: unknown): string | undefined;
/**
 * @param valueOrArguments - A value or the options object.
 */
export function stringifyJSON(valueOrArguments: unknown): string | undefined {
    const resolved = resolveStringify(valueOrArguments);
    if (isOmittedRoot(resolved.value)) return undefined;

    const writer: JSONWriteType = {
        circular: readChoice({
            functionName: "stringifyJSON",
            value: resolved.circular,
            name: "circular",
            allowed: stringifyCircularValues,
            fallback: "throw",
        }),
        gap: resolveGap(resolved.space),
        stable: resolved.stable,
    };
    return encode({
        value: resolved.value,
        key: "",
        indent: "",
        ancestors: new Set(),
        ignoreToJSON: false,
        writer,
    });
}

/** Reads a bare value or the options object. */
function resolveStringify(valueOrArguments: unknown): ResolvedStringifyType {
    const record = readParameterRecord({
        value: valueOrArguments,
        requiredKey: "value",
        allowedKeys: stringifyFields,
    });
    if (record !== undefined) {
        return {
            circular: record.circular,
            space: record.space,
            stable: record.stable === true,
            value: record.value,
        };
    }

    return {
        circular: undefined,
        space: undefined,
        stable: false,
        value: valueOrArguments,
    };
}

/**
 * Whether a root value has no JSON text.
 *
 * @returns `true` for `undefined`, a function, a symbol, or a bigint.
 */
function isOmittedRoot(value: unknown): boolean {
    const valueType = typeof value;
    return (
        valueType === "undefined" ||
        valueType === "function" ||
        valueType === "symbol" ||
        valueType === "bigint"
    );
}

/**
 * Turns `space` into the indent `JSON.stringify` would use.
 *
 * @returns The indent text. Empty when there is no indent.
 */
function resolveGap(space: unknown): string {
    if (typeof space === "number") {
        if (!Number.isFinite(space)) return space > 0 ? " ".repeat(10) : "";

        const count = Math.trunc(space);
        if (count <= 0) return "";

        return " ".repeat(Math.min(count, 10));
    }

    if (typeof space === "string") return space.slice(0, 10);

    return "";
}

/**
 * Serializes one value to JSON text.
 *
 * `undefined` means the value is omitted. Callers that are building an array
 * turn that into `null`.
 *
 * @param key - The property name or index string. The root key is `""`.
 * @param ignoreToJSON - When true, `toJSON` is not called for this object.
 * @throws {@link RangeError} When a cycle is rejected.
 * @throws {@link TypeError} When a bigint is serialized.
 */
function encode({
    value,
    key,
    indent,
    ancestors,
    ignoreToJSON,
    writer,
}: {
    value: unknown;
    key: string;
    indent: string;
    ancestors: Set<object>;
    ignoreToJSON: boolean;
    writer: JSONWriteType;
}): string | undefined {
    if (!ignoreToJSON && isObjectLikeValue(value)) {
        const toJSON = readToJSON(value);
        if (toJSON !== undefined) {
            const next = toJSON.call(value, key);
            if (next !== value) {
                return encode({
                    value: next,
                    key,
                    indent,
                    ancestors,
                    ignoreToJSON: false,
                    writer,
                });
            }

            return encode({
                value,
                key,
                indent,
                ancestors,
                ignoreToJSON: true,
                writer,
            });
        }
    }

    if (value === null) return "null";

    const valueType = typeof value;
    if (
        valueType === "string" ||
        valueType === "number" ||
        valueType === "boolean"
    ) {
        return JSON.stringify(value);
    }

    if (valueType === "bigint") {
        throw new TypeError("Do not know how to serialize a BigInt");
    }

    if (
        valueType === "undefined" ||
        valueType === "function" ||
        valueType === "symbol"
    ) {
        return undefined;
    }

    // Every other type was handled above, so only a non-null object is left.
    const objectValue = value as object;
    const unboxed = unboxedPrimitive(objectValue);
    if (unboxed !== undefined) {
        return encode({
            value: unboxed,
            key,
            indent,
            ancestors,
            ignoreToJSON: true,
            writer,
        });
    }

    if (ancestors.has(objectValue)) return circularText(writer.circular);

    ancestors.add(objectValue);
    try {
        if (Array.isArray(objectValue)) {
            return encodeArray({
                value: objectValue,
                indent,
                ancestors,
                writer,
            });
        }

        return encodeObject({ value: objectValue, indent, ancestors, writer });
    } finally {
        ancestors.delete(objectValue);
    }
}

/**
 * Serializes an array.
 *
 * Holes, `undefined`, functions, and symbols become `null`.
 *
 * @param ancestors - Objects on the path from the root. `value` is included.
 * @returns JSON array text.
 */
function encodeArray({
    value,
    indent,
    ancestors,
    writer,
}: {
    value: unknown[];
    indent: string;
    ancestors: Set<object>;
    writer: JSONWriteType;
}): string {
    const childIndent = writer.gap.length === 0 ? "" : indent + writer.gap;
    const parts: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
        const current = Object.hasOwn(value, index) ? value[index] : undefined;
        const encoded = encode({
            value: current,
            key: String(index),
            indent: childIndent,
            ancestors,
            ignoreToJSON: false,
            writer,
        });
        const rendered = encoded === undefined ? "null" : encoded;
        parts.push(
            writer.gap.length === 0 ? rendered : `${childIndent}${rendered}`,
        );
    }

    if (parts.length === 0) return "[]";
    if (writer.gap.length === 0) return `[${parts.join(",")}]`;

    return `[\n${parts.join(",\n")}\n${indent}]`;
}

/**
 * Serializes an object's own enumerable string keys.
 *
 * @param ancestors - Objects on the path from the root. `value` is included.
 * @returns JSON object text.
 */
function encodeObject({
    value,
    indent,
    ancestors,
    writer,
}: {
    value: object;
    indent: string;
    ancestors: Set<object>;
    writer: JSONWriteType;
}): string {
    const keys = Object.keys(value);
    if (writer.stable) {
        keys.sort();
    }

    const childIndent = writer.gap.length === 0 ? "" : indent + writer.gap;
    const parts: string[] = [];
    for (const key of keys) {
        const encoded = encode({
            value: readOwnProperty({ value, key }),
            key,
            indent: childIndent,
            ancestors,
            ignoreToJSON: false,
            writer,
        });
        if (encoded === undefined) {
            continue;
        }

        const rendered = `${JSON.stringify(key)}:${writer.gap.length === 0 ? "" : " "}${encoded}`;
        parts.push(
            writer.gap.length === 0 ? rendered : `${childIndent}${rendered}`,
        );
    }

    if (parts.length === 0) return "{}";
    if (writer.gap.length === 0) return `{${parts.join(",")}}`;

    return `{\n${parts.join(",\n")}\n${indent}}`;
}

/**
 * The JSON text used for a cycle, or `undefined` when the key is omitted.
 *
 * @throws {@link RangeError} When `circular` is `"throw"`.
 */
function circularText(circular: StringifyCircularType): string | undefined {
    if (circular === "throw") {
        throw new RangeError(
            `stringifyJSON: expected no cycle when "circular" is "throw", but received a value that points at an ancestor.`,
        );
    }

    if (circular === "replace") return JSON.stringify(circularMarker);

    return undefined;
}

/**
 * Reads `toJSON` when the object has a function by that name.
 *
 * @returns The method, or `undefined` when it is missing.
 */
function readToJSON(
    value: object,
): ((this: object, key: string) => unknown) | undefined {
    if (!Object.hasOwn(value, "toJSON") && !("toJSON" in value)) {
        return undefined;
    }

    const candidate = (value as { toJSON?: unknown }).toJSON;
    if (typeof candidate !== "function") return undefined;

    return candidate as (this: object, key: string) => unknown;
}

/**
 * Unwraps a boxed string, number, or boolean.
 *
 * @returns The primitive, or `undefined` when `value` is not boxed.
 */
function unboxedPrimitive(
    value: object,
): string | number | boolean | undefined {
    const tag = valueTag(value);
    if (tag === "[object Number]") return Number(value);
    if (tag === "[object String]") return String(value);
    if (tag === "[object Boolean]") {
        const primitive = (value as { valueOf(): unknown }).valueOf();
        return primitive === true;
    }

    return undefined;
}
