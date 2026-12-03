import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { cutsProtectedBlock } from "./cuts-protected-block.util.js";
import type { MarkdownBlockType } from "./parse-markdown-blocks.util.js";

const propertySeed = 20_261_130;

function block(
    kind: MarkdownBlockType["kind"],
    start: number,
    end: number,
): MarkdownBlockType {
    return { kind, start, end, lineSpans: [], headingPath: [] } as never;
}

/** The rule as a scan over every block, with no search. */
function cutsByScan(
    boundary: number,
    contentStart: number,
    blocks: readonly MarkdownBlockType[],
): boolean {
    for (const candidate of blocks) {
        const isProtected =
            candidate.kind === "code-fence" ||
            candidate.kind === "table" ||
            candidate.kind === "list-item";
        if (!isProtected) continue;
        const overlaps =
            boundary < candidate.end && contentStart > candidate.start;
        if (!overlaps) continue;
        const coversBlock =
            boundary <= candidate.start && contentStart >= candidate.end;
        if (!coversBlock) return true;
    }
    return false;
}

const blocksArbitrary = fc
    .array(
        fc.tuple(
            fc.constantFrom(
                "paragraph",
                "heading",
                "table",
                "list-item",
                "blockquote",
                "code-fence",
            ),
            fc.integer({ min: 1, max: 12 }),
            fc.integer({ min: 0, max: 3 }),
        ),
        { maxLength: 30 },
    )
    .map((items) => {
        let cursor = 0;
        return items.map(([kind, length, gap]) => {
            cursor += gap;
            const created = block(
                kind as MarkdownBlockType["kind"],
                cursor,
                cursor + length,
            );
            cursor += length;
            return created;
        });
    });

describe("cutsProtectedBlock", () => {
    it("is false with no blocks", () => {
        expect(cutsProtectedBlock(0, 10, [])).toBe(false);
    });

    it("cuts a protected block that starts before the boundary and ends inside the overlap", () => {
        const blocks = [block("table", 0, 10), block("paragraph", 10, 20)];
        expect(cutsProtectedBlock(4, 12, blocks)).toBe(true);
        expect(cutsProtectedBlock(0, 12, blocks)).toBe(false);
        expect(cutsProtectedBlock(10, 12, blocks)).toBe(false);
    });

    it("ignores paragraphs and headings", () => {
        const blocks = [block("paragraph", 0, 10), block("heading", 10, 20)];
        expect(cutsProtectedBlock(4, 15, blocks)).toBe(false);
    });

    it("agrees with a scan of every block", () => {
        fc.assert(
            fc.property(
                blocksArbitrary,
                fc.integer({ min: 0, max: 400 }),
                fc.integer({ min: 0, max: 400 }),
                (blocks, first, second) => {
                    const boundary = Math.min(first, second);
                    const contentStart = Math.max(first, second);
                    expect(
                        cutsProtectedBlock(boundary, contentStart, blocks),
                    ).toBe(cutsByScan(boundary, contentStart, blocks));
                },
            ),
            { numRuns: 500, seed: propertySeed },
        );
    });

    it("reads about log n blocks to find the first one past the boundary", () => {
        const blocks = Array.from({ length: 100_000 }, (_, index) =>
            block("paragraph", index * 10, index * 10 + 9),
        );
        let reads = 0;
        const counted = blocks.map(
            (source) =>
                new Proxy(source, {
                    get(target, property, receiver) {
                        reads += 1;
                        return Reflect.get(target, property, receiver);
                    },
                }),
        );
        expect(cutsProtectedBlock(500_000, 500_050, counted)).toBe(false);
        expect(reads).toBeLessThan(200);
    });
});
