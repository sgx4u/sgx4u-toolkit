import { isPlainObject } from "@sgx4u/object";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";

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

/** Whether `value` is a JSON primitive, including null. */
export function isJsonPrimitive(value: unknown): boolean {
    if (value === null) return true;
    if (typeof value === "string" || typeof value === "boolean") return true;
    return typeof value === "number" && Number.isFinite(value);
}

/**
 * Whether objects or arrays inside `value` are nested more than `limit` deep.
 *
 * Walks level by level instead of recursing, so a hostile or generated
 * document cannot overflow the stack here. A value reached again, as in a
 * cyclic input, counts at the shallowest level it was first seen.
 */
export function isNestedDeeperThan(value: unknown, limit: number): boolean {
    const seen = new WeakSet<object>();
    let level: unknown[] = [value];
    for (let depth = 1; level.length > 0; depth += 1) {
        const next: unknown[] = [];
        for (const item of level) {
            if (typeof item !== "object" || item === null || seen.has(item)) {
                continue;
            }
            seen.add(item);
            if (depth > limit) return true;
            for (const child of Object.values(item)) next.push(child);
        }
        level = next;
    }
    return false;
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
