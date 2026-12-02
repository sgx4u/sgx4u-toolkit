import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    extractJSON,
    parseLLMJSON,
    parsePartialJSON,
    repairJSON,
} from "../index.js";
import { createJSONStream, parseNDJSONStream } from "../stream.js";

const jsonValue = fc.jsonValue({ maxDepth: 3 });

/**
 * Fixed seed for every property, so a run that passes here passes in CI.
 * A new generator input is found by changing this value locally, not by
 * letting CI draw a fresh one on every push.
 */
const propertySeed = 20_261_130;

/**
 * The two prefix properties parse every prefix of each generated document,
 * about 7,000 coverage-instrumented parses per run. That stays under a second
 * alone but passed 5 s on CI, where turbo runs every package's tests at once
 * on a two-core runner, so they get their own budget instead of fewer inputs.
 */
const prefixPropertyTimeout = 30_000;

async function collect<Value>(source: AsyncIterable<Value>): Promise<Value[]> {
    const values: Value[] = [];
    for await (const value of source) values.push(value);
    return values;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** True when `next` only adds keys, elements, or string characters. */
function isExtension(previous: unknown, next: unknown): boolean {
    if (typeof previous === "string" && typeof next === "string") {
        return next.startsWith(previous);
    }
    if (Array.isArray(previous) && Array.isArray(next)) {
        if (previous.length > next.length) return false;
        return previous.every((item, index) => isExtension(item, next[index]));
    }
    if (isRecord(previous) && isRecord(next)) {
        return Object.keys(previous).every(
            (key) =>
                Object.hasOwn(next, key) &&
                isExtension(previous[key], next[key]),
        );
    }
    return Object.is(previous, next);
}

function prototypesAreUntouched(value: unknown): boolean {
    if (Array.isArray(value)) return value.every(prototypesAreUntouched);
    if (!isRecord(value)) return true;
    if (Object.getPrototypeOf(value) !== Object.prototype) return false;
    return Object.values(value).every(prototypesAreUntouched);
}

describe("JSON invariants", () => {
    it("round-trips every JSON value as a complete parse", () => {
        fc.assert(
            fc.property(jsonValue, (value) => {
                const text = JSON.stringify(value);
                const parsed = parsePartialJSON(text);
                expect(parsed?.complete).toBe(true);
                // `JSON.stringify(-0)` is "0", so the text, not the generated
                // value, is what a parse can reproduce.
                expect(parsed?.value).toEqual(JSON.parse(text));
                expect(parsed).not.toHaveProperty("truncatedAt");
            }),
            { numRuns: 40, seed: propertySeed },
        );
    });

    it(
        "keeps every prefix of an object or array defined until the full text",
        { timeout: prefixPropertyTimeout },
        () => {
            fc.assert(
                fc.property(
                    fc.oneof(
                        fc.array(jsonValue, { maxLength: 4 }),
                        fc.dictionary(
                            fc.string({ minLength: 1, maxLength: 6 }),
                            jsonValue,
                            { maxKeys: 4 },
                        ),
                    ),
                    (value) => {
                        const text = JSON.stringify(value);
                        const wrongPrefixes: number[] = [];
                        for (
                            let length = 1;
                            length <= text.length;
                            length += 1
                        ) {
                            const parsed = parsePartialJSON(
                                text.slice(0, length),
                            );
                            if (parsed?.complete !== (length === text.length)) {
                                wrongPrefixes.push(length);
                            }
                        }
                        expect(wrongPrefixes).toEqual([]);
                    },
                ),
                { numRuns: 30, seed: propertySeed },
            );
        },
    );

    it(
        "only extends a dropped partial as more of the text arrives",
        { timeout: prefixPropertyTimeout },
        () => {
            fc.assert(
                fc.property(
                    fc.oneof(
                        fc.array(jsonValue, { maxLength: 4 }),
                        fc.dictionary(
                            fc.string({ minLength: 1, maxLength: 6 }),
                            jsonValue,
                            { maxKeys: 4 },
                        ),
                    ),
                    (value) => {
                        const text = JSON.stringify(value);
                        let previous: unknown;
                        let hasPrevious = false;
                        const shrinkingPrefixes: number[] = [];
                        for (
                            let length = 1;
                            length <= text.length;
                            length += 1
                        ) {
                            const parsed = parsePartialJSON(
                                text.slice(0, length),
                                {
                                    truncatedNumber: "drop",
                                },
                            );
                            if (
                                hasPrevious &&
                                !isExtension(previous, parsed?.value)
                            ) {
                                shrinkingPrefixes.push(length);
                            }
                            previous = parsed?.value;
                            hasPrevious = true;
                        }
                        expect(shrinkingPrefixes).toEqual([]);
                    },
                ),
                { numRuns: 25, seed: propertySeed },
            );
        },
    );

    it(
        "reports a truncation pointer whose parent exists in the full document",
        () => {
            const container = jsonValue.filter(
                (value) => typeof value === "object" && value !== null,
            );
            fc.assert(
                fc.property(container, (value) => {
                    const text = JSON.stringify(value);
                    for (let end = 1; end < text.length; end += 1) {
                        const parsed = parsePartialJSON(text.slice(0, end));
                        if (parsed === undefined || parsed.complete) continue;
                        const segments = (parsed.truncatedAt ?? "")
                            .split("/")
                            .slice(1)
                            .map((segment) =>
                                segment
                                    .replaceAll("~1", "/")
                                    .replaceAll("~0", "~"),
                            );
                        const last = segments.pop();
                        let node: unknown = value;
                        for (const segment of segments) {
                            node = (node as Record<string, unknown>)[segment];
                        }
                        expect(typeof node).toBe("object");
                        if (last === undefined) continue;
                        if (Array.isArray(node)) {
                            expect(Number(last)).toBeLessThanOrEqual(
                                node.length,
                            );
                        } else {
                            expect(Object.hasOwn(node as object, last)).toBe(
                                true,
                            );
                        }
                    }
                }),
                { numRuns: 25, seed: propertySeed },
            );
        },
        prefixPropertyTimeout,
    );

    it("repairs valid JSON to the same value and always returns parseable text", () => {
        fc.assert(
            fc.property(jsonValue, (value) => {
                const text = JSON.stringify(value);
                const repaired = repairJSON(text);
                expect(repaired).toBeDefined();
                expect(JSON.parse(repaired ?? "")).toEqual(JSON.parse(text));
            }),
            { numRuns: 30, seed: propertySeed },
        );
        fc.assert(
            fc.property(fc.string({ maxLength: 40 }), (text) => {
                const repaired = repairJSON(text);
                if (repaired === undefined) return;
                expect(() => JSON.parse(repaired)).not.toThrow();
            }),
            { numRuns: 40, seed: propertySeed },
        );
    });

    it("does not throw for an arbitrary string", () => {
        fc.assert(
            fc.asyncProperty(fc.string({ maxLength: 48 }), async (text) => {
                expect(() => extractJSON(text)).not.toThrow();
                expect(() => repairJSON(text)).not.toThrow();
                expect(() => parsePartialJSON(text)).not.toThrow();
                await parseLLMJSON({ text });
            }),
            { numRuns: 30, seed: propertySeed },
        );
    });

    it("matches one-shot parsing when a document is split", async () => {
        await fc.assert(
            fc.asyncProperty(
                jsonValue,
                fc.array(fc.integer({ min: 1, max: 5 }), { maxLength: 6 }),
                async (value, widths) => {
                    const text = JSON.stringify(value);
                    const chunks: string[] = [];
                    let index = 0;
                    for (const width of widths) {
                        if (index >= text.length) break;
                        chunks.push(text.slice(index, index + width));
                        index += width;
                    }
                    if (index < text.length) chunks.push(text.slice(index));
                    async function* source() {
                        for (const chunk of chunks) yield chunk;
                    }
                    const updates = await collect(
                        createJSONStream().read(source()),
                    );
                    const parsed = parsePartialJSON(text);
                    expect(updates.at(-1)?.value).toEqual(parsed?.value);
                    expect(updates.at(-1)?.complete).toBe(true);
                },
            ),
            { numRuns: 25, seed: propertySeed },
        );
    });

    it("does not yield the same update twice in a row, however the chunks split", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.jsonValue({ maxDepth: 4 }),
                fc.array(fc.integer({ min: 1, max: 7 }), { maxLength: 30 }),
                async (value, widths) => {
                    const text = JSON.stringify(value);
                    const chunks: string[] = [];
                    let index = 0;
                    for (const width of widths) {
                        if (index >= text.length) break;
                        chunks.push(text.slice(index, index + width));
                        index += width;
                    }
                    if (index < text.length) chunks.push(text.slice(index));
                    async function* source() {
                        for (const chunk of chunks) yield chunk;
                    }
                    const updates = await collect(
                        createJSONStream().read(source()),
                    );
                    for (let at = 1; at < updates.length; at += 1) {
                        expect(updates[at]).not.toEqual(updates[at - 1]);
                    }
                },
            ),
            { numRuns: 60, seed: propertySeed },
        );
    });

    it("reads the same final value from a stream however text after it is split", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.jsonValue({ maxDepth: 2 }),
                fc.constantFrom(" junk", " ]", " {}", "\nx"),
                fc.array(fc.integer({ min: 1, max: 6 }), { maxLength: 8 }),
                async (value, trailing, widths) => {
                    const text = JSON.stringify(value) + trailing;
                    const chunks: string[] = [];
                    let index = 0;
                    for (const width of widths) {
                        if (index >= text.length) break;
                        chunks.push(text.slice(index, index + width));
                        index += width;
                    }
                    if (index < text.length) chunks.push(text.slice(index));
                    async function* source() {
                        for (const chunk of chunks) yield chunk;
                    }
                    const updates = await collect(
                        createJSONStream().read(source()),
                    );
                    expect(updates.at(-1)?.value).toEqual(
                        JSON.parse(JSON.stringify(value)),
                    );
                    expect(updates.at(-1)?.complete).toBe(true);
                },
            ),
            { numRuns: 40, seed: propertySeed },
        );
    });

    it("never repeats an item when a JSON Lines stream ends mid-line", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.jsonValue({ maxDepth: 3 }),
                fc.integer({ min: 1, max: 60 }),
                fc.array(fc.integer({ min: 1, max: 7 }), { maxLength: 30 }),
                async (value, cut, widths) => {
                    const line = JSON.stringify(value);
                    const text = `${line}\n${line.slice(0, cut)}`;
                    const chunks: string[] = [];
                    let index = 0;
                    for (const width of widths) {
                        if (index >= text.length) break;
                        chunks.push(text.slice(index, index + width));
                        index += width;
                    }
                    if (index < text.length) chunks.push(text.slice(index));
                    async function* source() {
                        for (const chunk of chunks) yield chunk;
                    }
                    const items = await collect(
                        parseNDJSONStream({ source: source() }),
                    );
                    for (let at = 1; at < items.length; at += 1) {
                        expect(items[at]).not.toEqual(items[at - 1]);
                    }
                },
            ),
            { numRuns: 60, seed: propertySeed },
        );
    });

    it("does not modify Object.prototype", () => {
        fc.assert(
            fc.property(jsonValue, (value) => {
                const parsed = parsePartialJSON(
                    `{"__proto__":${JSON.stringify(value)}}`,
                );
                expect(Object.getPrototypeOf(parsed?.value)).toBe(
                    Object.prototype,
                );
                expect(prototypesAreUntouched(parsed?.value)).toBe(true);
                expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
            }),
            { numRuns: 20, seed: propertySeed },
        );
    });
});
