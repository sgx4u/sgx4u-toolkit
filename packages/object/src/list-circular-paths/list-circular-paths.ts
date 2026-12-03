import { defaultPathDelimiter } from "../constants/object-options.constants.js";
import type { PathSegmentType, PathStyleType } from "../types/path.type.js";
import { forEachChild } from "../utils/child.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import {
    formatDotPathText,
    formatJSONPointerText,
} from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { ListCircularPathsArgumentsType } from "./list-circular-paths.type.js";

const circularFields = ["value", "pathStyle", "pathDelimiter"] as const;

type ResolvedCircularType = {
    pathDelimiter: string;
    pathStyle: PathStyleType;
    value: unknown;
};

/**
 * Lists the paths of edges that point at an ancestor.
 *
 * Pass a value, or `{ value, pathStyle, pathDelimiter }`. The walk covers
 * the same children as `forEachChild`. An unknown `pathStyle` is `"dot"`.
 * Acyclic values and primitives return an empty array. The function does
 * not throw for bad options or cycles, and it does not mutate the input.
 *
 * @returns The formatted paths, in depth-first order.
 * @example
 * const box: { self?: object } = {};
 * box.self = box;
 * listCircularPaths(box);
 */
export function listCircularPaths(
    listCircularPathsArguments: ListCircularPathsArgumentsType,
): string[];
export function listCircularPaths(value: unknown): string[];
/**
 * @param valueOrArguments - A value or the options object.
 */
export function listCircularPaths(valueOrArguments: unknown): string[] {
    const resolved = resolveCircular(valueOrArguments);
    const paths: string[] = [];
    collectCycles({
        value: resolved.value,
        path: [],
        ancestors: new Set(),
        cleared: new Set(),
        paths,
        pathStyle: resolved.pathStyle,
        pathDelimiter: resolved.pathDelimiter,
    });

    return paths;
}

/**
 * Reads a bare value or the options object.
 *
 * Invalid style and delimiter fall back instead of throwing.
 */
function resolveCircular(valueOrArguments: unknown): ResolvedCircularType {
    const record = readParameterRecord({
        value: valueOrArguments,
        requiredKey: "value",
        allowedKeys: circularFields,
    });
    if (record === undefined) {
        return {
            pathDelimiter: defaultPathDelimiter,
            pathStyle: "dot",
            value: valueOrArguments,
        };
    }

    return {
        pathDelimiter: readDelimiter(record.pathDelimiter),
        pathStyle: readStyle(record.pathStyle),
        value: record.value,
    };
}

/** Reads a path style, falling back to `"dot"`. */
function readStyle(value: unknown): PathStyleType {
    if (value === "json-pointer") return "json-pointer";

    return "dot";
}

/**
 * Reads a delimiter, falling back to `"."`.
 *
 * @returns A non-empty separator.
 */
function readDelimiter(value: unknown): string {
    if (typeof value === "string" && value.length > 0) return value;

    return defaultPathDelimiter;
}

/**
 * Records cycle edges under `value`.
 *
 * Ancestors are removed after the node so a later sibling can point at it
 * without being treated as a cycle. A child that is an ancestor is recorded
 * and not entered.
 *
 * @param cleared - Nodes whose whole subtree has no cycle edge, so a shared
 * node is walked once instead of once per path that reaches it.
 * @param paths - Formatted cycle paths. This array is mutated.
 */
function collectCycles({
    value,
    path,
    ancestors,
    cleared,
    paths,
    pathStyle,
    pathDelimiter,
}: {
    value: unknown;
    path: readonly PathSegmentType[];
    ancestors: Set<object>;
    cleared: Set<object>;
    paths: string[];
    pathStyle: PathStyleType;
    pathDelimiter: string;
}): void {
    if (
        !isObjectLikeValue(value) ||
        ancestors.has(value) ||
        cleared.has(value)
    ) {
        return;
    }

    const recorded = paths.length;
    ancestors.add(value);
    forEachChild({
        value,
        visit: (child, key) => {
            const edge = [...path, segmentFor(key)];
            if (isObjectLikeValue(child) && ancestors.has(child)) {
                const text = formatCycle({
                    path: edge,
                    pathStyle,
                    pathDelimiter,
                });
                paths.push(text);
                return;
            }

            collectCycles({
                value: child,
                path: edge,
                ancestors,
                cleared,
                paths,
                pathStyle,
                pathDelimiter,
            });
        },
    });
    ancestors.delete(value);
    if (paths.length === recorded) cleared.add(value);
}

/** Turns a child key into a path segment. */
function segmentFor(key: PropertyKey): PathSegmentType {
    if (typeof key === "number" && Number.isFinite(key)) return key;
    if (typeof key === "string") return key;
    if (typeof key === "symbol") return key.toString();

    return "value";
}

/**
 * Formats one cycle path.
 *
 * @param pathStyle - `"dot"` or `"json-pointer"`.
 * @returns The path text. Segments here are strings and finite numbers, which always format.
 */
function formatCycle({
    path,
    pathStyle,
    pathDelimiter,
}: {
    path: readonly PathSegmentType[];
    pathStyle: PathStyleType;
    pathDelimiter: string;
}): string {
    if (pathStyle === "json-pointer") {
        return formatJSONPointerText(path) as string;
    }

    return formatDotPathText({
        segments: path,
        delimiter: pathDelimiter,
    }) as string;
}
