import { afterEach, describe, expect, it } from "vitest";
import type { HasPathArgumentsType } from "./has-path.type.js";
import { hasPath } from "./has-path.js";

function sparseTriple(): number[] {
    const values: number[] = [];
    values[0] = 1;
    values[2] = 3;
    return values;
}

afterEach(() => {
    delete (Object.prototype as { polluted?: unknown }).polluted;
});

describe("hasPath", () => {
    it("reports own keys and ignores inherited keys by default", () => {
        const child = Object.create({ id: 1 }) as { name?: string };
        child.name = "Ada";

        expect(hasPath({ object: child, path: "name" })).toBe(true);
        expect(hasPath({ object: child, path: "id" })).toBe(false);
        expect(hasPath({ object: child, path: "id", inherited: true })).toBe(
            true,
        );
        expect(hasPath({ object: {}, path: "toString" })).toBe(false);
        expect(hasPath({ object: {}, path: "toString", inherited: true })).toBe(
            true,
        );
    });

    it("returns false for a sparse hole even when inherited is true", () => {
        const sparse = sparseTriple();

        expect(hasPath({ object: sparse, path: 1 })).toBe(false);
        expect(hasPath({ object: sparse, path: "1", inherited: true })).toBe(
            false,
        );
        expect(hasPath({ object: sparse, path: 0 })).toBe(true);
        expect(hasPath({ object: sparse, path: "2" })).toBe(true);
    });

    it("treats an empty path as present and an illegal path as missing", () => {
        expect(hasPath({ object: null, path: "" })).toBe(true);
        expect(hasPath({ object: 5, path: "" })).toBe(true);
        expect(hasPath({ object: { a: 1 }, path: "a..b" })).toBe(false);
        expect(hasPath({ object: { a: 1 }, path: "missing" })).toBe(false);
    });

    it("returns false for unknown options and never throws", () => {
        const object = { a: 1 };
        const cases = [
            {
                object,
                path: "a",
                pathStyle: "bad",
            },
            { object, path: "a", pathDelimiter: "" },
            {
                object,
                path: "a",
                prototypeKeys: "bad",
            },
            {
                object,
                path: "a",
                inherited: "yes",
            },
        ] as unknown as HasPathArgumentsType[];

        for (const hasPathArguments of cases) {
            expect(() => hasPath(hasPathArguments)).not.toThrow();
            expect(hasPath(hasPathArguments)).toBe(false);
        }
    });

    it("does not throw for prototypeKeys throw and does not pollute", () => {
        const payload = JSON.parse('{"__proto__": {"polluted": true}}');

        expect(
            hasPath({
                object: payload,
                path: "__proto__.polluted",
                prototypeKeys: "throw",
            }),
        ).toBe(false);
        expect(
            hasPath({
                object: payload,
                path: "__proto__",
                prototypeKeys: "keep",
            }),
        ).toBe(true);
        expect(hasPath({ object: {}, path: "__proto__.polluted" })).toBe(false);
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });
});

describe("hasPath delimiter validation", () => {
    it.each([
        { scenario: "an empty string", pathDelimiter: "" },
        { scenario: "a number", pathDelimiter: 1 },
        { scenario: "null", pathDelimiter: null },
    ])("returns false for $scenario as the delimiter", ({ pathDelimiter }) => {
        expect(
            hasPath({
                object: { a: 1 },
                path: "a",
                pathDelimiter,
            } as unknown as HasPathArgumentsType),
        ).toBe(false);
    });

    it("accepts a custom non-empty delimiter", () => {
        expect(
            hasPath({
                object: { a: { b: 1 } },
                path: "a/b",
                pathDelimiter: "/",
            }),
        ).toBe(true);
    });
});

describe("hasPath path shapes", () => {
    it.each([
        { scenario: "an object", path: {} },
        { scenario: "null", path: null },
        { scenario: "an array that holds a boolean", path: ["a", true] },
        { scenario: "an array that holds NaN", path: ["a", Number.NaN] },
        {
            scenario: "an array that holds Infinity",
            path: [Number.POSITIVE_INFINITY],
        },
    ])("returns false for a path that is $scenario", ({ path }) => {
        expect(
            hasPath({
                object: { a: { b: 1 } },
                path,
            } as unknown as HasPathArgumentsType),
        ).toBe(false);
    });

    it("accepts an array of strings and finite numbers", () => {
        expect(hasPath({ object: { a: [10, 20] }, path: ["a", 1] })).toBe(true);
    });
});

describe("hasPath option types", () => {
    it.each([
        { scenario: "a number pathStyle", option: { pathStyle: 1 } },
        { scenario: "a number prototypeKeys", option: { prototypeKeys: 1 } },
    ])("returns false for $scenario", ({ option }) => {
        expect(
            hasPath({
                object: { a: 1 },
                path: "a",
                ...option,
            } as unknown as HasPathArgumentsType),
        ).toBe(false);
    });
});
