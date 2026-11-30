import { describe, expect, it } from "vitest";
import { parsePartialJSON, repairJSON } from "../index.js";

describe("repairJSON", () => {
    it("keeps a valid JSON primitive that has no object or array", () => {
        expect(repairJSON('""')).toBe('""');
        expect(repairJSON("null")).toBe("null");
        expect(repairJSON("true")).toBe("true");
        expect(repairJSON("  12  ")).toBe("12");
        expect(repairJSON('"["')).toBe('"["');
        expect(JSON.parse(repairJSON('"["') ?? "")).toBe("[");
    });

    it("reproduces the text JSON.stringify wrote for a negative zero", () => {
        // The shrunk input from the repair property: `[-0]` serializes as
        // `[0]`, so the parse must equal `JSON.parse(text)`, not `[-0]`.
        const text = JSON.stringify([-0]);
        expect(text).toBe("[0]");
        expect(repairJSON(text)).toBe("[0]");
        expect(JSON.parse(repairJSON(text) ?? "")).toEqual(JSON.parse(text));
        expect(parsePartialJSON(text)).toEqual({ value: [0], complete: true });
    });

    it("repairs a root primitive when there is no object or array", () => {
        expect(repairJSON("True")).toBe("true");
        expect(repairJSON("  False \n")).toBe("false");
        expect(repairJSON("None")).toBe("null");
        expect(repairJSON("NaN")).toBe("null");
        expect(repairJSON("'hello'")).toBe('"hello"');
        expect(repairJSON('"cut off')).toBe('"cut off"');
        expect(repairJSON("hello world")).toBeUndefined();
        expect(repairJSON("42 is the answer")).toBeUndefined();
    });

    it("returns undefined instead of throwing past 512 levels of nesting", () => {
        expect(repairJSON("[".repeat(512))).toBe(
            "[".repeat(512) + "]".repeat(512),
        );
        expect(repairJSON("[".repeat(513))).toBeUndefined();
        expect(() => repairJSON("[".repeat(20_000))).not.toThrow();
        expect(repairJSON("[".repeat(20_000))).toBeUndefined();
    });

    it("returns valid JSON unchanged aside from outer whitespace", () => {
        expect(repairJSON('  {"a":1,"b":[true,null]}  ')).toBe(
            '{"a":1,"b":[true,null]}',
        );
        expect(JSON.parse(repairJSON('{"n":-0}') ?? "")).toEqual(
            JSON.parse('{"n":-0}'),
        );
    });

    it("repairs fences, quotes, commas, comments, and literals", () => {
        expect(repairJSON("```json\n{a: 1,}\n```")).toBe('{"a":1}');
        expect(repairJSON("{'a': 'it\\'s'}")).toBe('{"a":"it\'s"}');
        expect(repairJSON("[1 2 3]")).toBe("[1,2,3]");
        expect(repairJSON('{"a": 1 "b": 2}')).toBe('{"a":1,"b":2}');
        expect(repairJSON("{/* c */ a: 1}")).toBe('{"a":1}');
        expect(repairJSON("{a: True, b: False, c: None}")).toBe(
            '{"a":true,"b":false,"c":null}',
        );
        expect(repairJSON("[undefined, NaN, Infinity, -Infinity]")).toBe(
            "[null,null,null,null]",
        );
    });

    it("closes a truncated value and drops an incomplete number", () => {
        expect(repairJSON('{"a": "hi')).toBe('{"a":"hi"}');
        expect(repairJSON('{"a": 12')).toBe('{"a":12}');
        expect(repairJSON('{"a": 1.')).toBe("{}");
        expect(repairJSON('{"a": -')).toBe("{}");
        expect(repairJSON('{"a": 1e')).toBe("{}");
    });

    it("terminates a string that ends in a lone backslash", () => {
        const repaired = repairJSON('{"a":"hello\\');
        expect(repaired).toBe('{"a":"hello"}');
        expect(JSON.parse(repaired ?? "")).toEqual({ a: "hello" });
    });

    it("escapes raw control characters inside strings", () => {
        const repaired = repairJSON('{"a": "line1\nline2"}');
        expect(JSON.parse(repaired ?? "")).toEqual({ a: "line1\nline2" });
    });

    it("keeps __proto__ as data when it repairs", () => {
        const repaired = repairJSON('{__proto__: {"polluted": 1}}');
        const value = JSON.parse(repaired ?? "") as object;
        expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
        expect(Object.hasOwn(value, "__proto__")).toBe(true);
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });

    it("returns undefined when nothing can be repaired", () => {
        expect(repairJSON("hello")).toBeUndefined();
        expect(repairJSON("[1,,2]")).toBeUndefined();
        expect(repairJSON('{"a" 1}')).toBeUndefined();
        expect(() => repairJSON(1 as unknown as string)).toThrow(TypeError);
    });
});
