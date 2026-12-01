import type { ObjectDiffType } from "../types/object-diff.type.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "./dangerous-key.util.js";
import { isPlainObjectValue } from "./value-kind.util.js";

/**
 * Applies a patch that has already been validated.
 *
 * `replacements` maps each source container to the copy built for it. A
 * cycle that the diff treats as unchanged is pointed at that copy, so the
 * result does not keep the pre-patch object.
 */
export function applyDiff({
    object,
    patch,
    replacements = new Map<object, object>(),
    functionName,
}: {
    object: unknown;
    patch: ObjectDiffType;
    replacements?: Map<object, object>;
    functionName: string;
}): unknown {
    switch (patch.kind) {
        case "unchanged":
            return object;
        case "added":
            return patch.value;
        case "removed":
            return undefined;
        case "changed":
            return patch.to;
        case "object":
            return applyProperties({
                object,
                properties: patch.properties,
                replacements,
                functionName,
            });
        case "array":
            return applyItems({
                object,
                items: patch.items,
                replacements,
                functionName,
            });
    }
}

/**
 * Reports whether `value` is an `ObjectDiffType`, including nested diffs.
 *
 * A cycle in the patch is invalid.
 *
 * @returns `true` when `value` is a valid diff.
 */
export function isObjectDiff(value: unknown): value is ObjectDiffType {
    return isDiffNode({ value, stack: new Set(), done: new Set() });
}

/**
 * Validates one diff node.
 *
 * @param value - The candidate.
 * @param stack - Diff objects currently being validated.
 * @param done - Diff objects that already passed validation.
 */
function isDiffNode({
    value,
    stack,
    done,
}: {
    value: unknown;
    stack: Set<object>;
    done: Set<object>;
}): boolean {
    if (!isPlainObjectValue(value)) return false;
    if (done.has(value)) return true;
    if (stack.has(value)) return false;

    stack.add(value);
    const valid = hasDiffShape({ value, stack, done });
    stack.delete(value);
    if (valid) {
        done.add(value);
    }

    return valid;
}

/**
 * Checks the discriminator and the fields that belong to it.
 *
 * @param stack - Diff objects currently being validated.
 * @param done - Diff objects that already passed validation.
 * @returns `true` when the shape matches `ObjectDiffType`.
 */
function hasDiffShape({
    value,
    stack,
    done,
}: {
    value: Record<string, unknown>;
    stack: Set<object>;
    done: Set<object>;
}): boolean {
    const kind = value.kind;
    if (kind === "unchanged") return true;
    if (kind === "added" || kind === "removed") {
        return Object.hasOwn(value, "value");
    }

    if (kind === "changed") {
        return Object.hasOwn(value, "from") && Object.hasOwn(value, "to");
    }

    if (kind === "object") {
        return isPropertyMap({ value: value.properties, stack, done });
    }

    if (kind === "array") {
        return isItemList({ value: value.items, stack, done });
    }

    return false;
}

/**
 * Whether `value` is a map of valid diffs.
 *
 * @param value - The `properties` field.
 * @param stack - Diff objects currently being validated.
 * @param done - Diff objects that already passed validation.
 */
function isPropertyMap({
    value,
    stack,
    done,
}: {
    value: unknown;
    stack: Set<object>;
    done: Set<object>;
}): boolean {
    if (!isPlainObjectValue(value)) return false;

    for (const key of Object.keys(value)) {
        if (!isDiffNode({ value: value[key], stack, done })) return false;
    }

    return true;
}

/**
 * Whether `value` is a list of `{ index, diff }` entries.
 *
 * @param value - The `items` field.
 * @param stack - Diff objects currently being validated.
 * @param done - Diff objects that already passed validation.
 * @returns `true` when every entry is valid.
 */
function isItemList({
    value,
    stack,
    done,
}: {
    value: unknown;
    stack: Set<object>;
    done: Set<object>;
}): boolean {
    if (!Array.isArray(value)) return false;

    for (const item of value) {
        if (!isPlainObjectValue(item)) return false;

        const index = item.index;
        if (typeof index !== "number" || !isSafeIndex(index)) return false;
        if (!isDiffNode({ value: item.diff, stack, done })) return false;
    }

    return true;
}

/**
 * Whether `index` can address an array slot.
 *
 * @returns `true` for a safe integer that is not negative.
 */
function isSafeIndex(index: number): boolean {
    return Number.isSafeInteger(index) && index >= 0;
}

/**
 * Copies a plain object and applies each property diff.
 *
 * @param object - The current value. A non-plain value starts from `{}`.
 * @param properties - Property diffs. Unchanged entries are ignored.
 */
function applyProperties({
    object,
    properties,
    replacements,
    functionName,
}: {
    object: unknown;
    properties: Record<string, ObjectDiffType>;
    replacements: Map<object, object>;
    functionName: string;
}): Record<string, unknown> {
    const copy = copyPlain(object, functionName);
    if (isPlainObjectValue(object)) replacements.set(object, copy);

    for (const [key, diff] of Object.entries(properties)) {
        applyProperty({ target: copy, key, diff, replacements, functionName });
    }

    rebindCopy({ copy, replacements, functionName });
    return copy;
}

/**
 * Writes one property diff onto a copy.
 *
 * @param target - The copied object. It is mutated.
 */
function applyProperty({
    target,
    key,
    diff,
    replacements,
    functionName,
}: {
    target: Record<string, unknown>;
    key: string;
    diff: ObjectDiffType;
    replacements: Map<object, object>;
    functionName: string;
}): void {
    if (diff.kind === "unchanged") return;
    if (diff.kind === "removed") {
        Reflect.deleteProperty(target, key);
        return;
    }

    if (diff.kind === "added") {
        writeOwnProperty({
            functionName,
            target,
            key,
            value: diff.value,
            prototypeKeys: "keep",
        });

        return;
    }

    if (diff.kind === "changed") {
        writeOwnProperty({
            functionName,
            target,
            key,
            value: diff.to,
            prototypeKeys: "keep",
        });

        return;
    }

    const current = Object.hasOwn(target, key)
        ? readOwnProperty({ value: target, key })
        : undefined;
    writeOwnProperty({
        functionName,
        target,
        key,
        value: applyDiff({
            object: current,
            patch: diff,
            replacements,
            functionName,
        }),
        prototypeKeys: "keep",
    });
}

/**
 * Rebuilds an array from original indexes.
 *
 * An added diff at an existing index inserts the new value and keeps the
 * original element after it. A removed diff omits that index. Later elements
 * shift with those edits.
 *
 * @param object - The current value. A non-array is treated as empty.
 * @param items - Index diffs. The last diff for an index wins.
 */
function applyItems({
    object,
    items,
    replacements,
    functionName,
}: {
    object: unknown;
    items: Array<{ index: number; diff: ObjectDiffType }>;
    replacements: Map<object, object>;
    functionName: string;
}): unknown[] {
    const source = Array.isArray(object) ? object : [];
    const byIndex = new Map<number, ObjectDiffType>();
    let maxIndex = source.length - 1;
    for (const item of items) {
        byIndex.set(item.index, item.diff);
        if (item.index > maxIndex) {
            maxIndex = item.index;
        }
    }

    const result: unknown[] = [];
    if (Array.isArray(object)) replacements.set(object, result);

    for (let index = 0; index <= maxIndex; index += 1) {
        appendIndex({
            result,
            source,
            index,
            diff: byIndex.get(index),
            replacements,
            functionName,
        });
    }

    rebindCopy({ copy: result, replacements, functionName });
    return result;
}

/**
 * Appends the value for one original index.
 *
 * @param result - The array being built. It is mutated.
 */
function appendIndex({
    result,
    source,
    index,
    diff,
    replacements,
    functionName,
}: {
    result: unknown[];
    source: unknown[];
    index: number;
    diff: ObjectDiffType | undefined;
    replacements: Map<object, object>;
    functionName: string;
}): void {
    const hasOriginal = index < source.length;
    if (diff === undefined || diff.kind === "unchanged") {
        if (hasOriginal) appendSourceElement({ result, source, index });

        return;
    }

    if (diff.kind === "removed") return;
    if (diff.kind === "added") {
        result.push(diff.value);
        if (hasOriginal) appendSourceElement({ result, source, index });

        return;
    }

    if (diff.kind === "changed") {
        result.push(diff.to);
        return;
    }

    const current = hasOriginal ? source[index] : undefined;
    result.push(
        applyDiff({ object: current, patch: diff, replacements, functionName }),
    );
}

/**
 * Copies one source element, leaving a hole when the index is missing.
 *
 * `push(undefined)` would store an own `undefined` and stop matching the hole.
 */
function appendSourceElement({
    result,
    source,
    index,
}: {
    result: unknown[];
    source: unknown[];
    index: number;
}): void {
    if (Object.hasOwn(source, index)) {
        result.push(source[index]);
        return;
    }

    result.length += 1;
}

/**
 * Points copied properties at the new containers instead of the inputs.
 *
 * The diff records a cycle as unchanged, so the shallow copy still holds the
 * original object. Replacing that reference keeps the cycle on the result.
 */
function rebindCopy({
    copy,
    replacements,
    functionName,
}: {
    copy: object;
    replacements: Map<object, object>;
    functionName: string;
}): void {
    // copyPlain only copies enumerable data symbols; a rebuilt array has none.
    const keys: PropertyKey[] = [
        ...Object.keys(copy),
        ...Object.getOwnPropertySymbols(copy),
    ];

    for (const key of keys) {
        const value = readOwnProperty({ value: copy, key });
        if (typeof value !== "object" || value === null) continue;

        const replacement = replacements.get(value);
        if (replacement === undefined) continue;

        writeOwnProperty({
            functionName,
            target: copy,
            key,
            value: replacement,
            prototypeKeys: "keep",
        });
    }
}

/**
 * Copies own enumerable keys onto a new dictionary.
 *
 * A null prototype stays null. A value that is not a plain object yields `{}`.
 */
function copyPlain(
    object: unknown,
    functionName: string,
): Record<string, unknown> {
    if (!isPlainObjectValue(object)) return {};

    const target = createDictionary(object);
    for (const key of Object.keys(object)) {
        writeOwnProperty({
            functionName,
            target,
            key,
            value: readOwnProperty({ value: object, key }),
            prototypeKeys: "keep",
        });
    }

    for (const symbol of Object.getOwnPropertySymbols(object)) {
        const descriptor = Object.getOwnPropertyDescriptor(object, symbol);
        if (descriptor?.enumerable === true && "value" in descriptor) {
            writeOwnProperty({
                functionName,
                target,
                key: symbol,
                value: descriptor.value,
                prototypeKeys: "keep",
            });
        }
    }

    return target;
}
