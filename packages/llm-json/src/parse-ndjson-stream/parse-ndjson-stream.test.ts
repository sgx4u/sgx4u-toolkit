import { describe, expect, it } from "vitest";
import { parseNDJSONStream } from "../stream.js";
import type { StandardSchemaV1 } from "../stream.js";

async function collect<Value>(source: AsyncIterable<Value>): Promise<Value[]> {
    const values: Value[] = [];
    for await (const value of source) values.push(value);
    return values;
}

describe("parseNDJSONStream", () => {
    it("parses complete lines and a partial last line", async () => {
        async function* chunks() {
            yield '{"a":1}\r\n';
            yield "\n";
            yield '{"b":';
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        const settled = items.filter(
            (item) => item.complete || item.value === undefined,
        );
        expect(settled[0]).toMatchObject({
            value: { a: 1 },
            complete: true,
            line: 1,
            issues: [],
        });
        expect(items.at(-1)).toMatchObject({
            value: {},
            complete: false,
            line: 3,
        });
    });

    it("yields an issue for a malformed line and continues", async () => {
        async function* chunks() {
            yield "{bad}\n";
            yield "[1,2]\n";
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items[0]).toMatchObject({
            value: undefined,
            complete: false,
            line: 1,
        });
        expect(items[0]?.issues[0]?.message).toContain("Line 1");
        expect(items.at(-1)).toMatchObject({
            value: [1, 2],
            complete: true,
            line: 2,
            issues: [],
        });
    });

    it("validates a complete line against a schema", async () => {
        const schema: StandardSchemaV1<unknown, { a: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                validate(value) {
                    if (
                        typeof value === "object" &&
                        value !== null &&
                        "a" in value &&
                        value.a === 1
                    ) {
                        return { value: { a: 1 } };
                    }
                    return { issues: [{ message: "mismatch" }] };
                },
            },
        };
        async function* chunks() {
            yield '{"a":1}\n{"a":2}\n';
        }
        const items = await collect(
            parseNDJSONStream({ source: chunks(), schema }),
        );
        expect(items[0]).toMatchObject({ value: { a: 1 }, issues: [] });
        expect(items[1]?.issues).toEqual([{ message: "mismatch" }]);
    });

    it("settles a last line that ends on a carriage return", async () => {
        async function* chunks() {
            yield '{"a":1}\r';
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items.at(-1)).toEqual({
            value: { a: 1 },
            complete: true,
            line: 1,
            issues: [],
        });
    });

    it("keeps a carriage return inside a line when more text follows it", async () => {
        async function* chunks() {
            yield "[1,\r";
            yield "2]\n";
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items.at(-1)).toEqual({
            value: [1, 2],
            complete: true,
            line: 1,
            issues: [],
        });
    });

    it("pushes flushed bytes into the last line", async () => {
        const bytes = new TextEncoder().encode('{"a":"€');
        async function* chunks() {
            yield bytes.slice(0, -1);
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items.at(-1)).toEqual({
            value: { a: "\uFFFD" },
            complete: false,
            line: 1,
            issues: [],
        });
    });

    it("yields no partial for a failed line and reports it when the line ends", async () => {
        async function* chunks() {
            yield "{bad";
            yield " more";
            yield "\n";
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items).toEqual([
            {
                value: undefined,
                complete: false,
                line: 1,
                issues: [{ message: "Line 1 is not valid JSON." }],
            },
        ]);
    });

    it("releases the ReadableStream lock when iteration is cancelled", async () => {
        let cancelled = false;
        const source = new ReadableStream<string>({
            pull(controller) {
                controller.enqueue('{"a":1}\n');
            },
            cancel() {
                cancelled = true;
            },
        });

        for await (const item of parseNDJSONStream({ source })) {
            expect(item).toMatchObject({ value: { a: 1 }, line: 1 });
            break;
        }

        expect(cancelled).toBe(true);
        expect(source.locked).toBe(false);
    });

    it("throws when source is missing", () => {
        expect(() =>
            parseNDJSONStream({
                source: null as unknown as ReadableStream<string>,
            }),
        ).toThrow(TypeError);
    });
});
