import type { PathSegmentType } from "../types/path.type.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { forEachChild } from "../utils/child.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import { assertFunction } from "../utils/describe-received.util.js";

import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type {
    WalkObjectArgumentsType,
    WalkObjectVisitType,
    WalkObjectVisitorType,
} from "./walk-object.type.js";

type WalkChildType = {
    key: PropertyKey;
    value: unknown;
};

type WalkFrameType = {
    ancestors: Set<object>;
    includeArrays: boolean;
    leafOnly: boolean;
    maxDepth: number;
    visitor: WalkObjectVisitorType;
};

/**
 * Walks a value depth-first and calls `visitor` for each visited node.
 *
 * Plain objects, arrays, class instances, maps, sets, and error causes are
 * walked through `forEachChild`. A cycle is not visited again. `skip` stops
 * the children of the current node. The input is not mutated.
 *
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @throws {@link TypeError} When the arguments value is not an object, or when `visitor` is not a function.
 */
export function walkObject(walkObjectArguments: WalkObjectArgumentsType): void {
    const resolved =
        readArgumentRecord<WalkObjectArgumentsType>(walkObjectArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "walkObject",
                "walkObjectArguments",
                "a plain object",
                walkObjectArguments,
            ),
        );
    }

    assertFunction({
        functionName: "walkObject",
        value: resolved.visitor,
        name: "visitor",
    });
    const maxDepth =
        typeof resolved.maxDepth === "number"
            ? resolved.maxDepth
            : Number.POSITIVE_INFINITY;
    visitNode({
        value: resolved.object,
        path: [],
        depth: 0,
        parent: undefined,
        key: undefined,
        frame: {
            ancestors: new Set(),
            includeArrays: resolved.includeArrays !== false,
            leafOnly: resolved.leafOnly === true,
            maxDepth,
            visitor: resolved.visitor,
        },
    });
}

/**
 * Visits one node and then its children.
 *
 * @param depth - The level of this node. The root is 0.
 * @param parent - The parent container, or `undefined` at the root.
 * @param key - The key that selected this node, or `undefined` at the root.
 */
function visitNode({
    value,
    path,
    depth,
    parent,
    key,
    frame,
}: {
    value: unknown;
    path: readonly PathSegmentType[];
    depth: number;
    parent: unknown;
    key: PropertyKey | undefined;
    frame: WalkFrameType;
}): void {
    if (depth > frame.maxDepth) return;
    if (isObjectLikeValue(value) && frame.ancestors.has(value)) return;

    const children = listChildren({
        value,
        includeArrays: frame.includeArrays,
    });
    let skipped = false;
    if (!frame.leafOnly || children.length === 0) {
        const visit: WalkObjectVisitType = {
            path,
            skip: () => {
                skipped = true;
            },
            value,
        };
        if (key !== undefined) {
            visit.key = key;
        }

        if (parent !== undefined) {
            visit.parent = parent;
        }

        frame.visitor(visit);
    }

    if (skipped || children.length === 0 || depth >= frame.maxDepth) return;

    const container = value as object;
    frame.ancestors.add(container);
    for (const child of children) {
        visitNode({
            value: child.value,
            path: childPath({ path, key: child.key }),
            depth: depth + 1,
            parent: container,
            key: child.key,
            frame,
        });
    }

    frame.ancestors.delete(container);
}

/**
 * Lists the children this walk would enter.
 *
 * @returns The children, in walk order. Empty for leaves.
 */
function listChildren({
    value,
    includeArrays,
}: {
    value: unknown;
    includeArrays: boolean;
}): WalkChildType[] {
    if (!isObjectLikeValue(value)) return [];
    if (!includeArrays && Array.isArray(value)) return [];

    const children: WalkChildType[] = [];
    forEachChild({
        value,
        visit: (child, key) => {
            children.push({ key, value: child });
        },
    });
    return children;
}

/**
 * Appends a string or number key to `path`.
 *
 * Other keys stay on `visit.key` and are not path segments.
 *
 * @returns A new path.
 */
function childPath({
    path,
    key,
}: {
    path: readonly PathSegmentType[];
    key: PropertyKey;
}): PathSegmentType[] {
    if (typeof key === "string" || typeof key === "number") {
        return [...path, key];
    }

    return [...path];
}
