import { isPlainObject } from "@sgx4u/object";
import { parseJSONPointer } from "@sgx4u/object/json-patch";
import { schemaPointer } from "./schema-pointer.util.js";

/**
 * Pointers of schema objects whose local `$ref` participates in a cycle.
 *
 * The walk follows local pointers only. An external `$ref` is not an edge.
 * Every object on a cycle is included, so a pair of definitions that point
 * at each other are both reported.
 */
export function findRecursiveSchemaPointers(
    document: Record<string, unknown>,
): Set<string> {
    const edges = new Map<string, string[]>();
    collectReferenceEdges(document, [], edges, new WeakSet());

    const recursive = new Set<string>();
    for (const [source, targets] of edges) {
        for (const target of targets) {
            if (referenceReachesSource(source, target, edges, new Set())) {
                recursive.add(source);
            }
        }
    }
    return recursive;
}

/**
 * Whether `target` is `source`, an ancestor of `source`, or contains a
 * `$ref` that eventually reaches one of those.
 */
function referenceReachesSource(
    source: string,
    target: string,
    edges: Map<string, string[]>,
    seen: Set<string>,
): boolean {
    if (
        target === source ||
        (target === "" && source !== "") ||
        (target !== "" && source.startsWith(`${target}/`))
    ) {
        return true;
    }
    if (seen.has(target)) return false;
    seen.add(target);

    for (const [refSource, targets] of edges) {
        const insideTarget =
            target === ""
                ? refSource !== ""
                : refSource === target || refSource.startsWith(`${target}/`);
        if (!insideTarget) continue;
        for (const next of targets) {
            if (referenceReachesSource(source, next, edges, seen)) return true;
        }
    }
    return false;
}

/**
 * JSON Pointer target of a local `$ref`, or `undefined` when it is external.
 *
 * `"#"` is the whole document. `"#/"` plus a pointer is local. Any other
 * string, including a URL, is external.
 */
export function referenceTargetPointer(reference: string): string | undefined {
    if (reference === "#") return "";
    if (!reference.startsWith("#/")) return undefined;

    const segments = parseJSONPointer(reference.slice(1));
    if (segments === undefined) return undefined;
    return schemaPointer(segments);
}

function collectReferenceEdges(
    value: unknown,
    segments: (string | number)[],
    edges: Map<string, string[]>,
    seen: WeakSet<object>,
): void {
    if (typeof value === "object" && value !== null) {
        if (seen.has(value)) return;
        seen.add(value);
    }
    if (Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
            collectReferenceEdges(
                value[index],
                [...segments, index],
                edges,
                seen,
            );
        }
        return;
    }
    if (!isPlainObject(value)) return;

    const pointer = schemaPointer(segments);
    if (typeof value.$ref === "string") {
        const target = referenceTargetPointer(value.$ref);
        if (target !== undefined) {
            const existing = edges.get(pointer);
            if (existing) existing.push(target);
            else edges.set(pointer, [target]);
        }
    }

    for (const key of Object.keys(value)) {
        collectReferenceEdges(value[key], [...segments, key], edges, seen);
    }
}
