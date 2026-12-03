import { describe, expect, it } from "vitest";
import { parsePartialJson, repairJson } from "../index.js";

describe("repairJson", () => {
    it("keeps a valid JSON primitive that has no object or array", () => {
        expect(repairJson('""')).toBe('""');
        expect(repairJson("null")).toBe("null");
        expect(repairJson("true")).toBe("true");
        expect(repairJson("  12  ")).toBe("12");
        expect(repairJson('"["')).toBe('"["');
        expect(JSON.parse(repairJson('"["') ?? "")).toBe("[");
    });

    it("reproduces the text JSON.stringify wrote for a negative zero", () => {
        // The shrunk input from the repair property: `[-0]` serializes as
        // `[0]`, so the parse must equal `JSON.parse(text)`, not `[-0]`.
        const text = JSON.stringify([-0]);
        expect(text).toBe("[0]");
        expect(repairJson(text)).toBe("[0]");
        expect(JSON.parse(repairJson(text) ?? "")).toEqual(JSON.parse(text));
        expect(parsePartialJson(text)).toEqual({ value: [0], complete: true });
    });

    it("repairs a root primitive when there is no object or array", () => {
        expect(repairJson("True")).toBe("true");
        expect(repairJson("  False \n")).toBe("false");
        expect(repairJson("None")).toBe("null");
        expect(repairJson("NaN")).toBe("null");
        expect(repairJson("'hello'")).toBe('"hello"');
        expect(repairJson('"cut off')).toBe('"cut off"');
        expect(repairJson("hello world")).toBeUndefined();
        expect(repairJson("42 is the answer")).toBeUndefined();
    });

    it("returns undefined instead of throwing past 512 levels of nesting", () => {
        expect(repairJson("[".repeat(512))).toBe(
            "[".repeat(512) + "]".repeat(512),
        );
        expect(repairJson("[".repeat(513))).toBeUndefined();
        expect(() => repairJson("[".repeat(20_000))).not.toThrow();
        expect(repairJson("[".repeat(20_000))).toBeUndefined();
    });

    it("returns valid JSON unchanged aside from outer whitespace", () => {
        expect(repairJson('  {"a":1,"b":[true,null]}  ')).toBe(
            '{"a":1,"b":[true,null]}',
        );
        expect(JSON.parse(repairJson('{"n":-0}') ?? "")).toEqual(
            JSON.parse('{"n":-0}'),
        );
    });

    it("repairs fences, quotes, commas, comments, and literals", () => {
        expect(repairJson("```json\n{a: 1,}\n```")).toBe('{"a":1}');
        expect(repairJson("{'a': 'it\\'s'}")).toBe('{"a":"it\'s"}');
        expect(repairJson("[1 2 3]")).toBe("[1,2,3]");
        expect(repairJson('{"a": 1 "b": 2}')).toBe('{"a":1,"b":2}');
        expect(repairJson("{/* c */ a: 1}")).toBe('{"a":1}');
        expect(repairJson("{a: True, b: False, c: None}")).toBe(
            '{"a":true,"b":false,"c":null}',
        );
        expect(repairJson("[undefined, NaN, Infinity, -Infinity]")).toBe(
            "[null,null,null,null]",
        );
    });

    it("closes a truncated value and drops an incomplete number", () => {
        expect(repairJson('{"a": "hi')).toBe('{"a":"hi"}');
        expect(repairJson('{"a": 12')).toBe('{"a":12}');
        expect(repairJson('{"a": 1.')).toBe("{}");
        expect(repairJson('{"a": -')).toBe("{}");
        expect(repairJson('{"a": 1e')).toBe("{}");
    });

    it("terminates a string that ends in a lone backslash", () => {
        const repaired = repairJson('{"a":"hello\\');
        expect(repaired).toBe('{"a":"hello"}');
        expect(JSON.parse(repaired ?? "")).toEqual({ a: "hello" });
    });

    it("escapes raw control characters inside strings", () => {
        const repaired = repairJson('{"a": "line1\nline2"}');
        expect(JSON.parse(repaired ?? "")).toEqual({ a: "line1\nline2" });
    });

    it("keeps __proto__ as data when it repairs", () => {
        const repaired = repairJson('{__proto__: {"polluted": 1}}');
        const value = JSON.parse(repaired ?? "") as object;
        expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
        expect(Object.hasOwn(value, "__proto__")).toBe(true);
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });

    it("returns undefined when nothing can be repaired", () => {
        expect(repairJson("hello")).toBeUndefined();
        expect(repairJson("[1,,2]")).toBeUndefined();
        expect(repairJson('{"a" 1}')).toBeUndefined();
        expect(() => repairJson(1 as unknown as string)).toThrow(TypeError);
    });
});
