import { isPlainObject } from "@sgx4u/object";
import { parseJSONPointer } from "@sgx4u/object/json-patch";
import { schemaPointer } from "./schema-pointer.util.js";

/**
 * Pointers of schema objects whose local `$ref` participates in a cycle.
 *
 * The walk follows local pointers only. An external `$ref` is not an edge.
 * Every object on a cycle is included, so a pair of definitions that point
 * at each other are both reported.
 *
 * A `$ref` leads to every `$ref` inside the schema it targets, so the
 * references form a graph and a reference is recursive exactly when it lies
 * on a cycle of that graph. Strongly connected components find those in one
 * pass. Searching from each reference separately is cubic in the number of
 * references: a ring of a few hundred definitions took seconds.
 */
export function findRecursiveSchemaPointers(
    document: Record<string, unknown>,
): Set<string> {
    const edges = new Map<string, string[]>();
    collectReferenceEdges(document, [], edges, new WeakSet());

    // Sorted, so the references inside one target are a contiguous run.
    const sources = [...edges.keys()].sort();
    const position = new Map(sources.map((source, index) => [source, index]));
    const successors = (node: number): number[] => {
        const found: number[] = [];
        for (const target of edges.get(sources[node] as string) ?? []) {
            for (const inner of sourcesInside(target, sources)) {
                found.push(position.get(inner) as number);
            }
        }
        return found;
    };

    // Tarjan's algorithm, with an explicit stack so that a long chain of
    // definitions cannot overflow the call stack.
    const discovered: number[] = [];
    const lowest: number[] = [];
    const onStack: boolean[] = [];
    const stack: number[] = [];
    const recursive = new Set<string>();
    let counter = 0;
    const visit = (node: number): [number, number[], number] => {
        discovered[node] = lowest[node] = counter;
        counter += 1;
        stack.push(node);
        onStack[node] = true;
        return [node, successors(node), 0];
    };

    for (let start = 0; start < sources.length; start += 1) {
        if (discovered[start] !== undefined) continue;

        const frames = [visit(start)];
        for (let frame = frames.at(-1); frame !== undefined;) {
            const [node, next] = frame;
            if (frame[2] < next.length) {
                const successor = next[frame[2]] as number;
                frame[2] += 1;
                if (discovered[successor] === undefined) {
                    frames.push(visit(successor));
                } else if (onStack[successor]) {
                    lowest[node] = Math.min(
                        lowest[node] as number,
                        discovered[successor] as number,
                    );
                }
                frame = frames.at(-1);
                continue;
            }

            frames.pop();
            const parent = frames.at(-1);
            if (parent !== undefined) {
                lowest[parent[0]] = Math.min(
                    lowest[parent[0]] as number,
                    lowest[node] as number,
                );
            }
            if (lowest[node] === discovered[node]) {
                const component: number[] = [];
                for (let member = -1; member !== node;) {
                    member = stack.pop() as number;
                    onStack[member] = false;
                    component.push(member);
                }
                if (component.length > 1 || next.includes(node)) {
                    for (const member of component) {
                        recursive.add(sources[member] as string);
                    }
                }
            }
            frame = parent;
        }
    }
    return recursive;
}

/** The sources equal to `target` or under it. The root holds all but itself. */
function sourcesInside(
    target: string,
    sources: readonly string[],
): readonly string[] {
    if (target === "") return sources.filter((source) => source !== "");

    const start = lowerBound(sources, target);
    const inside = sources[start] === target ? [target] : [];
    // "/" and "0" are neighbors, so ["target/", "target0") is every pointer
    // under `target`.
    const under = lowerBound(sources, `${target}/`);
    const end = lowerBound(sources, `${target}0`);
    return inside.concat(sources.slice(under, end));
}

/** Index of the first element that is not less than `value`. */
function lowerBound(sorted: readonly string[], value: string): number {
    let low = 0;
    let high = sorted.length;
    while (low < high) {
        const middle = (low + high) >>> 1;
        if ((sorted[middle] as string) < value) low = middle + 1;
        else high = middle;
    }
    return low;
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
