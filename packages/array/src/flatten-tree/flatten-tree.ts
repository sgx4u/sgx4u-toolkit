import type { FlattenTreeArgumentsType } from "./flatten-tree.type.js";
import { readItem } from "../utils/array.util.js";
import { assertFunction } from "../utils/iteratee.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Walks a forest in depth-first pre-order and returns the nodes.
 *
 * Each node is emitted before its children. `getChildren` wins over
 * `childrenKey` when it is provided. `childrenKey` defaults to
 * `"children"`. Missing or non-array children make the node a leaf. If an
 * object node is already on the current path, that visit is skipped, so a
 * cycle does not throw or loop. Only object nodes are tracked. The input
 * is not mutated.
 *
 * @returns The nodes in pre-order, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `getChildren` is present and is not a function.
 */
export function flattenTree<Item>(
    flattenTreeArguments: FlattenTreeArgumentsType<Item>,
): Item[] | undefined;
export function flattenTree(
    flattenTreeArguments:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function flattenTree(
    flattenTreeArguments: unknown,
): unknown[] | undefined {
    const resolved =
        readArgumentRecord<FlattenTreeArgumentsType<unknown>>(
            flattenTreeArguments,
        );
    if (resolved === undefined) return undefined;
    if (resolved.getChildren !== undefined) {
        assertFunction({
            functionName: "flattenTree",
            name: "getChildren",
            value: resolved.getChildren,
        });
    }

    const array = readArray(resolved.array);
    if (array === undefined) return undefined;

    const childrenKey =
        resolved.childrenKey === undefined ? "children" : resolved.childrenKey;
    const getChildren =
        resolved.getChildren === undefined
            ? undefined
            : (resolved.getChildren as (node: unknown) => unknown);
    return walkForest({ array, childrenKey, getChildren });
}

/**
 * Emits every node, then its children, skipping objects already on the path.
 *
 * @param childrenKey - Property used when `getChildren` is omitted.
 * @param getChildren - Optional child reader. It wins over `childrenKey`.
 * @returns The nodes in pre-order.
 */
function walkForest({
    array,
    childrenKey,
    getChildren,
}: {
    array: readonly unknown[];
    childrenKey: string;
    getChildren: ((node: unknown) => unknown) | undefined;
}): unknown[] {
    const result: unknown[] = [];
    const path = new Set<object>();
    for (let index = 0; index < array.length; index += 1) {
        visitNode({
            node: readItem({ array, index }),
            childrenKey,
            getChildren,
            path,
            result,
        });
    }

    return result;
}

/**
 * Emits `node` and then walks its children.
 *
 * An object already on `path` is skipped. The object is removed from the
 * path after its children, so a later branch can visit it again.
 *
 * @param childrenKey - Property used when `getChildren` is omitted.
 */
function visitNode({
    node,
    childrenKey,
    getChildren,
    path,
    result,
}: {
    node: unknown;
    childrenKey: string;
    getChildren: ((node: unknown) => unknown) | undefined;
    path: Set<object>;
    result: unknown[];
}): void {
    const tracked = isObjectNode(node);
    if (tracked && path.has(node)) return;

    result.push(node);
    if (tracked) {
        path.add(node);
    }

    const children = readChildren({ node, childrenKey, getChildren });
    if (children !== undefined) {
        for (let index = 0; index < children.length; index += 1) {
            visitNode({
                node: readItem({ array: children, index }),
                childrenKey,
                getChildren,
                path,
                result,
            });
        }
    }

    if (tracked) {
        path.delete(node);
    }
}

/**
 * @returns `true` when `node` can take part in a cycle.
 */
function isObjectNode(node: unknown): node is object {
    return typeof node === "object" && node !== null;
}

/**
 * @param childrenKey - Property used when `getChildren` is omitted.
 * @param getChildren - Optional child reader. It wins over `childrenKey`.
 * @returns The child array, or `undefined` when the node is a leaf.
 */
function readChildren({
    node,
    childrenKey,
    getChildren,
}: {
    node: unknown;
    childrenKey: string;
    getChildren: ((node: unknown) => unknown) | undefined;
}): readonly unknown[] | undefined {
    if (getChildren !== undefined) {
        const children = getChildren(node);
        return Array.isArray(children) ? children : undefined;
    }

    if (!isObjectNode(node)) return undefined;

    const children = (node as Record<string, unknown>)[childrenKey];
    return Array.isArray(children) ? children : undefined;
}
