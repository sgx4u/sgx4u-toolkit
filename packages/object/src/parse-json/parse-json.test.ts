import { describe, expect, it } from "vitest";
import { parseJSON } from "./parse-json.js";
import type { ParseJSONArgumentsType } from "./parse-json.type.js";

function ownDangerous(value: Record<string, unknown>, key: string): void {
    Object.defineProperty(value, key, {
        configurable: true,
        enumerable: true,
        value: { admin: true },
        writable: true,
    });
}

describe("parseJSON", () => {
    it("parses JSON text", () => {
        expect(parseJSON('{"id":1}')).toEqual({ id: 1 });
        expect(parseJSON("null")).toBeNull();
        expect(parseJSON("[1,2]")).toEqual([1, 2]);
        expect(parseJSON({ text: '"ada"' })).toBe("ada");
    });

    it("drops dangerous keys", () => {
        const parsed = parseJSON(
            '{"__proto__":{"admin":true},"prototype":1,"constructor":2,"ok":3}',
        ) as Record<string, unknown>;
        expect(parsed).toEqual({ ok: 3 });
        expect(Object.hasOwn(parsed, "__proto__")).toBe(false);
        expect(Object.hasOwn(parsed, "prototype")).toBe(false);
        expect(Object.hasOwn(parsed, "constructor")).toBe(false);
        expect(({} as { admin?: boolean }).admin).toBeUndefined();
    });

    it("drops a dangerous key even when the reviver returns it", () => {
        const parsed = parseJSON({
            reviver: (_key, value) => value,
            text: '{"__proto__":{"admin":true},"role":"user"}',
        }) as Record<string, unknown>;
        expect(parsed).toEqual({ role: "user" });
        expect(Object.hasOwn(parsed, "__proto__")).toBe(false);
    });

    it("keeps a reviver result that has no dangerous key", () => {
        const sentinel = { ok: true };
        const parsed = parseJSON({
            reviver: (key, value) => (key === "a" ? sentinel : value),
            text: '{"a":1}',
        }) as { a: unknown };
        expect(parsed.a).toBe(sentinel);
    });

    it("strips a dangerous key built by the reviver", () => {
        const crafted: Record<string, unknown> = { ok: 1 };
        ownDangerous(crafted, "constructor");
        const parsed = parseJSON({
            reviver: () => crafted,
            text: "1",
        }) as Record<string, unknown>;
        expect(parsed.ok).toBe(1);
        expect(Object.hasOwn(parsed, "constructor")).toBe(false);
        expect(crafted.ok).toBe(1);
        expect(Object.hasOwn(crafted, "constructor")).toBe(true);
    });

    it("returns undefined for invalid JSON and non-strings", () => {
        expect(parseJSON("{")).toBeUndefined();
        expect(parseJSON("")).toBeUndefined();
        expect(parseJSON(1)).toBeUndefined();
        expect(parseJSON(null)).toBeUndefined();
        expect(
            parseJSON({ text: 1 } as unknown as ParseJSONArgumentsType),
        ).toBeUndefined();
        expect(
            parseJSON({
                extra: true,
                text: "{}",
            } as unknown as ParseJSONArgumentsType),
        ).toBeUndefined();
    });

    it("throws when reviver is present and not a function", () => {
        const parseJsonArguments = {
            reviver: "no",
            text: "{}",
        } as unknown as ParseJSONArgumentsType;
        expect(() => parseJSON(parseJsonArguments)).toThrow(TypeError);
    });
});

describe("parseJSON reviver results", () => {
    function withDangerousKey(key: string, value: Record<string, unknown>) {
        const target: Record<string, unknown> = { ...value };
        Object.defineProperty(target, key, {
            configurable: true,
            enumerable: true,
            value: { polluted: true },
            writable: true,
        });
        return target;
    }

    it("rethrows an error that the reviver throws", () => {
        expect(() =>
            parseJSON({
                text: "[1]",
                reviver: () => {
                    throw new RangeError("reviver failed");
                },
            }),
        ).toThrow(RangeError);
    });

    it.each(["__proto__", "constructor", "prototype"])(
        "drops a %s key that the reviver builds inside an object value",
        (key) => {
            const result = parseJSON({
                text: '{"a":1,"b":2}',
                reviver: (name, value) =>
                    name === "a" ? withDangerousKey(key, { kept: 1 }) : value,
            }) as { a: Record<string, unknown>; b: number };
            expect(Object.keys(result.a)).toEqual(["kept"]);
            expect(result.b).toBe(2);
        },
    );

    it("drops a dangerous key that the reviver builds inside an array element", () => {
        const result = parseJSON({
            text: "[1,2]",
            reviver: (name, value) =>
                name === "0"
                    ? withDangerousKey("__proto__", { kept: 1 })
                    : value,
        }) as [Record<string, unknown>, number];
        expect(Object.keys(result[0])).toEqual(["kept"]);
        expect(result[1]).toBe(2);
    });

    it("keeps a hole when the reviver deletes an array element", () => {
        const result = parseJSON({
            text: "[1,2,3]",
            reviver: (name, value) => (name === "1" ? undefined : value),
        }) as number[];
        expect(result.length).toBe(3);
        expect(1 in result).toBe(false);
        expect(result[0]).toBe(1);
        expect(result[2]).toBe(3);
    });

    it("keeps a hole when the reviver deletes an element and another element changed", () => {
        const result = parseJSON({
            text: "[1,2,3]",
            reviver: (name, value) => {
                if (name === "0") return withDangerousKey("__proto__", {});
                return name === "1" ? undefined : value;
            },
        }) as unknown[];
        expect(result.length).toBe(3);
        expect(1 in result).toBe(false);
        expect(Object.keys(result[0] as object)).toEqual([]);
    });

    it("keeps one shared object that the reviver returns twice", () => {
        const shared = { x: 1 };
        const rooted = parseJSON({
            text: '{"a":1,"b":2}',
            reviver: (name, value) =>
                name === "a" || name === "b" ? shared : value,
        }) as { a: unknown; b: unknown };
        expect(rooted.a).toBe(shared);
        expect(rooted.b).toBe(shared);
    });

    it("keeps one shared array that the reviver returns twice", () => {
        const shared = [1];
        const result = parseJSON({
            text: '{"a":1,"b":2}',
            reviver: (name, value) =>
                name === "a" || name === "b" ? shared : value,
        }) as { a: unknown; b: unknown };
        expect(result.a).toBe(shared);
        expect(result.b).toBe(shared);
    });
});
