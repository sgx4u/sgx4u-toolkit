import { isPlainObject } from "@sgx4u/object";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";

/** Writes `value` as an own enumerable property, including `"__proto__"`. */
export function setOwn(
    target: JsonSchemaObjectType,
    key: string,
    value: unknown,
): void {
    Object.defineProperty(target, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
    });
}

/**
 * Deep-copies a JSON value.
 *
 * Plain objects become new objects. Arrays become new arrays. A function,
 * symbol, bigint, or non-finite number is returned as `undefined` so the
 * caller can omit it. The input is not written to.
 */
export function cloneJsonValue(value: unknown): unknown {
    if (
        typeof value === "string" ||
        typeof value === "boolean" ||
        value === null
    ) {
        return value;
    }
    if (typeof value === "number")
        return Number.isFinite(value) ? value : undefined;
    if (Array.isArray(value)) {
        return value.map((item) => cloneJsonValue(item));
    }
    if (!isPlainObject(value)) return undefined;

    const copy: JsonSchemaObjectType = {};
    for (const key of Object.keys(value)) {
        const cloned = cloneJsonValue(value[key]);
        if (cloned !== undefined || value[key] === undefined) {
            if (value[key] !== undefined) setOwn(copy, key, cloned);
        }
    }
    return copy;
}

/** Whether `value` is a JSON primitive, including null. */
export function isJsonPrimitive(value: unknown): boolean {
    if (value === null) return true;
    if (typeof value === "string" || typeof value === "boolean") return true;
    return typeof value === "number" && Number.isFinite(value);
}
