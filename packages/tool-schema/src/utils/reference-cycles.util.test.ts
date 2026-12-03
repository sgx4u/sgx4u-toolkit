import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    findRecursiveSchemaPointers,
    referenceTargetPointer,
} from "./reference-cycles.util.js";

/**
 * The search this module used before it was made linear in the number of
 * definitions: for every `$ref`, walk every `$ref` inside what it targets,
 * rescanning all of them at each step. Too slow for a few hundred
 * definitions, but simple enough to trust as the meaning of "recursive".
 */
function findRecursivePointersByScanning(
    edges: Map<string, string[]>,
): Set<string> {
    function reaches(
        source: string,
        target: string,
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
        for (const [referencer, targets] of edges) {
            const inside =
                target === ""
                    ? referencer !== ""
                    : referencer === target ||
                      referencer.startsWith(`${target}/`);
            if (!inside) continue;
            for (const next of targets) {
                if (reaches(source, next, seen)) return true;
            }
        }
        return false;
    }

    const recursive = new Set<string>();
    for (const [source, targets] of edges) {
        for (const target of targets) {
            if (reaches(source, target, new Set())) recursive.add(source);
        }
    }
    return recursive;
}

function referenceTo(target: string): Record<string, unknown> {
    return { $ref: target };
}

describe("findRecursiveSchemaPointers", () => {
    it("finds a self reference and a pair of definitions that point at each other", () => {
        const recursive = findRecursiveSchemaPointers({
            type: "object",
            properties: { tree: referenceTo("#/$defs/Tree") },
            $defs: {
                Tree: {
                    type: "object",
                    properties: {
                        children: { items: referenceTo("#/$defs/Tree") },
                    },
                },
                Left: { properties: { right: referenceTo("#/$defs/Right") } },
                Right: { properties: { left: referenceTo("#/$defs/Left") } },
                Leaf: { type: "string" },
            },
        });

        expect([...recursive].sort()).toEqual([
            "/$defs/Left/properties/right",
            "/$defs/Right/properties/left",
            "/$defs/Tree/properties/children/items",
        ]);
    });

    it("does not report a reference that only reaches a definition without references", () => {
        expect(
            findRecursiveSchemaPointers({
                properties: {
                    a: referenceTo("#/$defs/A"),
                    b: referenceTo("#/$defs/A"),
                },
                $defs: { A: { type: "string" } },
            }).size,
        ).toBe(0);
    });

    it("finds a ring of a thousand definitions", () => {
        // The scanning search needs about half a minute here. This takes a few
        // dozen milliseconds, so it stays far inside the CI test timeout.
        const ring = 1000;
        const definitions: Record<string, unknown> = {};
        for (let index = 0; index < ring; index += 1) {
            definitions[`D${index}`] = {
                properties: {
                    next: referenceTo(`#/$defs/D${(index + 1) % ring}`),
                },
            };
        }

        const recursive = findRecursiveSchemaPointers({ $defs: definitions });

        expect(recursive.size).toBe(ring);
    });

    it("agrees with the scanning search on random reference graphs", () => {
        const names = ["d0", "d1", "d2", "d3"];
        const propertyNames = ["p0", "p1"];
        const targets = fc.constantFrom(
            "#",
            "#/$defs",
            "#/properties/root",
            "https://example.test/schema",
            ...names.map((name) => `#/$defs/${name}`),
            ...names.flatMap((name) =>
                propertyNames.map((p) => `#/$defs/${name}/properties/${p}`),
            ),
        );
        const property = fc.option(targets, { nil: undefined });
        const definition = fc.record({
            p0: property,
            p1: property,
        });

        fc.assert(
            fc.property(
                fc.record({
                    root: property,
                    d0: definition,
                    d1: definition,
                    d2: definition,
                    d3: definition,
                }),
                (graph) => {
                    const edges = new Map<string, string[]>();
                    const properties = (
                        entries: Record<string, string | undefined>,
                        base: string,
                    ): Record<string, unknown> => {
                        const result: Record<string, unknown> = {};
                        for (const [name, target] of Object.entries(entries)) {
                            if (target === undefined) {
                                result[name] = { type: "string" };
                                continue;
                            }
                            result[name] = referenceTo(target);
                            const pointer = referenceTargetPointer(target);
                            if (pointer !== undefined) {
                                edges.set(`${base}/properties/${name}`, [
                                    pointer,
                                ]);
                            }
                        }
                        return result;
                    };

                    const $defs: Record<string, unknown> = {};
                    for (const name of names) {
                        $defs[name] = {
                            properties: properties(
                                graph[name as "d0"],
                                `/$defs/${name}`,
                            ),
                        };
                    }
                    const document = {
                        properties: properties({ root: graph.root }, ""),
                        $defs,
                    };

                    expect(findRecursiveSchemaPointers(document)).toEqual(
                        findRecursivePointersByScanning(edges),
                    );
                },
            ),
            { seed: 20_261_203, numRuns: 300 },
        );
    });
});
