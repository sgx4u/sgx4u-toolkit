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
 *
 * An object or array reached again reuses its copy, so a cyclic input
 * gives a copy with the same cycle instead of overflowing the stack.
 */
export function cloneJsonValue(value: unknown): unknown {
    return cloneTrackedValue(value, new WeakMap());
}

function cloneTrackedValue(
    value: unknown,
    copies: WeakMap<object, unknown>,
): unknown {
    if (
        typeof value === "string" ||
        typeof value === "boolean" ||
        value === null
    ) {
        return value;
    }
    if (typeof value === "number")
        return Number.isFinite(value) ? value : undefined;
    if (typeof value === "object" && copies.has(value)) {
        return copies.get(value);
    }
    if (Array.isArray(value)) {
        const items: unknown[] = [];
        copies.set(value, items);
        for (const item of value) items.push(cloneTrackedValue(item, copies));
        return items;
    }
    if (!isPlainObject(value)) return undefined;

    const copy: JsonSchemaObjectType = {};
    copies.set(value, copy);
    for (const key of Object.keys(value)) {
        const item = value[key];
        if (item === undefined) continue;
        const cloned = cloneTrackedValue(item, copies);
        if (cloned !== undefined) setOwn(copy, key, cloned);
    }
    return copy;
}

/** Whether `value` is a JSON primitive, including null. */
export function isJsonPrimitive(value: unknown): boolean {
    if (value === null) return true;
    if (typeof value === "string" || typeof value === "boolean") return true;
    return typeof value === "number" && Number.isFinite(value);
}
