import { describe, expect, it } from "vitest";
import { getPath } from "../get-path/get-path.js";
import { mergeDeep } from "../merge-deep/merge-deep.js";
import { createObject } from "./create-object.js";

describe("createObject", () => {
    it("binds defaults without changing standalone functions", () => {
        const concatenated = createObject({
            arrayMerge: "concat",
            pathStyle: "json-pointer",
        });
        const replaced = createObject({ arrayMerge: "replace" });

        expect(
            concatenated.mergeDeep({ objects: [{ a: [1] }, { a: [2] }] }),
        ).toEqual({ a: [1, 2] });
        expect(
            replaced.mergeDeep({ objects: [{ a: [1] }, { a: [2] }] }),
        ).toEqual({ a: [2] });
        expect(mergeDeep({ objects: [{ a: [1] }, { a: [2] }] })).toEqual({
            a: [2],
        });
        expect(concatenated.getPath({ object: { a: 1 }, path: "/a" })).toBe(1);
        expect(
            concatenated.getPath({
                object: { a: 1 },
                path: "/a",
                pathStyle: "dot",
            }),
        ).toBeUndefined();
        expect(getPath({ object: { a: 1 }, path: "a" })).toBe(1);
        expect(Object.isFrozen(concatenated)).toBe(true);
        expect(
            concatenated.createObject().mergeDeep({
                objects: [{ a: [1] }, { a: [2] }],
            }),
        ).toEqual({ a: [1, 2] });
    });

    it("accepts every config field and lets a call replace it", () => {
        const object = createObject({
            arrayMerge: "index",
            circular: "skip",
            emptyValues: ["null", "undefined"],
            includeNonEnumerable: false,
            includeSymbols: false,
            keyCase: "snakeCase",
            locale: ["en"],
            maxDepth: 1,
            pathDelimiter: "/",
            pathStyle: "dot",
            preserveConsecutiveUppercase: false,
            prototypeKeys: "skip",
            prototypes: "strip",
        });

        expect(object.convertKeys({ object: { userName: 1 } })).toEqual({
            user_name: 1,
        });
        expect(
            object.convertKeys({
                case: "camelCase",
                object: { user_name: 1 },
            }),
        ).toEqual({ userName: 1 });
        expect(object.removeEmptyValues({ object: { a: null, b: 0 } })).toEqual(
            {
                b: 0,
            },
        );
        expect(object.flattenObject({ object: { a: { b: 1 } } })).toEqual({
            a: { b: 1 },
        });
        expect(object.getPath({ object: { a: { b: 1 } }, path: "a/b" })).toBe(
            1,
        );
        expect(object.cloneDeep({ nested: { id: 1 } })).toEqual({
            nested: { id: 1 },
        });
        expect(object.stringifyJSON({ self: 1 })).toBe('{"self":1}');
        expect(object.isPlainObject({})).toBe(true);
        expect(object.clone(1)).toBe(1);
        expect(object.parseJSON('{"a":1}')).toEqual({ a: 1 });
        expect(object.isValidJSON("{}")).toBe(true);
        expect(object.fromObjectEntries([["id", 1]])).toEqual({ id: 1 });
        expect(object.toMap({ id: 1 })?.get("id")).toBe(1);
        expect(object.createEmptyObject()).toEqual(Object.create(null));
        expect(object.assign({ objects: [{ a: 1 }, { b: 2 }] })).toEqual({
            a: 1,
            b: 2,
        });
        expect(object.pick({ keys: ["a"], object: { a: 1, b: 2 } })).toEqual({
            a: 1,
        });
        expect(object.sortKeys({ object: { b: 1, a: 2 } })).toEqual({
            a: 2,
            b: 1,
        });
        expect(object.isEqual({ first: 1, second: 1 })).toBe(true);
        expect(
            object.walkObject({ object: { a: 1 }, visitor: () => undefined }),
        ).toBeUndefined();
        expect(
            createObject({ maxDepth: Number.POSITIVE_INFINITY }).flattenObject({
                object: { a: 1 },
            }),
        ).toEqual({ a: 1 });
        expect(
            createObject({ locale: "en" }).sortKeys({ object: { b: 1, a: 2 } }),
        ).toEqual({
            a: 2,
            b: 1,
        });
    });

    it("throws when the config is not a plain object or a field is invalid", () => {
        expect(() => createObject(null as never)).toThrow(TypeError);
        expect(() => createObject([] as never)).toThrow(TypeError);
        expect(() => createObject({ pathDelimiter: "" })).toThrow(RangeError);
        expect(() => createObject({ pathStyle: "dots" as "dot" })).toThrow(
            RangeError,
        );
        expect(() => createObject({ keyCase: "camel" as "camelCase" })).toThrow(
            RangeError,
        );
        expect(() => createObject({ arrayMerge: "zip" as "replace" })).toThrow(
            RangeError,
        );
        expect(() => createObject({ prototypeKeys: "drop" as "skip" })).toThrow(
            RangeError,
        );
        expect(() => createObject({ circular: "loop" as "skip" })).toThrow(
            RangeError,
        );
        expect(() => createObject({ prototypes: "copy" as "strip" })).toThrow(
            RangeError,
        );
        expect(() =>
            createObject({ includeSymbols: "yes" as unknown as boolean }),
        ).toThrow(RangeError);
        expect(() =>
            createObject({
                includeNonEnumerable: "yes" as unknown as boolean,
            }),
        ).toThrow(RangeError);
        expect(() =>
            createObject({
                preserveConsecutiveUppercase: "yes" as unknown as boolean,
            }),
        ).toThrow(RangeError);
        expect(() =>
            createObject({ emptyValues: "null" as unknown as [] }),
        ).toThrow(RangeError);
        expect(() =>
            createObject({ emptyValues: ["missing" as "null"] }),
        ).toThrow(RangeError);
        expect(() => createObject({ locale: 1 as unknown as string })).toThrow(
            RangeError,
        );
        expect(() => createObject({ maxDepth: -1 })).toThrow(RangeError);
        expect(() => createObject({ maxDepth: Number.NaN })).toThrow(
            RangeError,
        );
        const object = createObject({ arrayMerge: "concat" });
        expect(() => object.createObject(1 as never)).toThrow(TypeError);
    });
});

describe("createObject value-form wrappers", () => {
    const configured = createObject({
        circular: "skip",
        includeNonEnumerable: true,
        includeSymbols: true,
        pathDelimiter: "/",
        pathStyle: "json-pointer",
    });
    const plain = createObject();

    it.each([
        { scenario: "a bare value", build: () => ({ a: { b: 1 } }) },
        {
            scenario: "an options object",
            build: () => ({ value: { a: { b: 1 } } }),
        },
    ])("locks nested objects from $scenario", ({ build }) => {
        const argument = build();
        const frozen = plain.freezeDeep(argument) as Record<string, unknown>;
        const sealed = plain.sealDeep(build()) as Record<string, unknown>;
        const limited = plain.preventExtensionsDeep(build()) as Record<
            string,
            unknown
        >;
        const target = "value" in argument ? (frozen.value as object) : frozen;
        expect(Object.isFrozen(target)).toBe(true);
        expect(
            Object.isSealed("value" in argument ? sealed.value : sealed),
        ).toBe(true);
        expect(
            Object.isExtensible("value" in argument ? limited.value : limited),
        ).toBe(false);
    });

    it("applies the bound circular policy to the locking functions", () => {
        const cycle: Record<string, unknown> = {};
        cycle.self = cycle;
        expect(() =>
            createObject({ circular: "throw" }).freezeDeep(cycle),
        ).toThrow();
        expect(Object.isFrozen(configured.freezeDeep(cycle))).toBe(true);
        expect(Object.isSealed(configured.sealDeep(cycle))).toBe(true);
        expect(
            Object.isExtensible(configured.preventExtensionsDeep(cycle)),
        ).toBe(false);
    });

    it("lists keys, values, entries, and size with and without bound symbol options", () => {
        const symbol = Symbol("id");
        const object: Record<PropertyKey, unknown> = { a: 1, [symbol]: 2 };
        Object.defineProperty(object, "hidden", {
            value: 3,
            enumerable: false,
        });
        expect(plain.getObjectKeys(object)).toEqual(["a"]);
        expect(plain.getObjectValues(object)).toEqual([1]);
        expect(plain.getObjectEntries(object)).toEqual([["a", 1]]);
        expect(plain.getObjectSize(object)).toBe(1);
        expect(configured.getObjectKeys(object)).toEqual([
            "a",
            "hidden",
            symbol,
        ]);
        expect(configured.getObjectValues(object)).toEqual([1, 3, 2]);
        expect(configured.getObjectEntries(object)).toEqual([
            ["a", 1],
            ["hidden", 3],
            [symbol, 2],
        ]);
        expect(configured.getObjectSize(object)).toBe(2);
        expect(
            plain.getObjectKeys({ object, includeSymbols: true } as never),
        ).toEqual(["a", symbol]);
        expect(
            plain.getObjectSize({
                object: { a: { b: 1 } },
                deep: true,
            } as never),
        ).toBe(2);
    });

    it("inverts from a bare object and from an options object", () => {
        expect(plain.invert({ a: "x" })).toEqual({ x: "a" });
        expect(plain.invert({ object: { a: "x" } } as never)).toEqual({
            x: "a",
        });
    });

    it("lists circular paths in the bound style", () => {
        const box: Record<string, unknown> = {};
        box.self = box;
        expect(plain.listCircularPaths(box)).toEqual(["self"]);
        expect(configured.listCircularPaths(box)).toEqual(["/self"]);
        expect(
            configured.listCircularPaths({ value: box, pathStyle: "dot" }),
        ).toEqual(["self"]);
    });

    it("parses object paths in the bound style", () => {
        expect(plain.parseObjectPath("a.b")).toEqual(["a", "b"]);
        expect(configured.parseObjectPath("/a/b")).toEqual(["a", "b"]);
        expect(
            plain.parseObjectPath({ path: "a/b", pathDelimiter: "/" }),
        ).toEqual(["a", "b"]);
    });
});

describe("createObject configuration edges", () => {
    it("works without a config and layers a later config on an empty one", () => {
        const empty = createObject();
        expect(empty.getPath({ object: { a: 1 }, path: "a" })).toBe(1);
        expect(
            empty
                .createObject({ pathStyle: "json-pointer" })
                .getPath({ object: { a: 1 }, path: "/a" }),
        ).toBe(1);
    });

    it("passes a call argument that is not a plain object straight through", () => {
        expect(createObject().mergeDeep(1 as never)).toBeUndefined();
    });

    it.each([
        {
            scenario: "preserve",
            circular: "preserve" as const,
            expected: "throws",
        },
        {
            scenario: "skip",
            circular: "skip" as const,
            expected: '{"name":"box"}',
        },
        {
            scenario: "replace",
            circular: "replace" as const,
            expected: '{"name":"box","self":"[Circular]"}',
        },
    ])(
        "reads a bound circular policy of $scenario for stringifyJSON",
        ({ circular, expected }) => {
            const box: Record<string, unknown> = { name: "box" };
            box.self = box;
            const bound = createObject({ circular });
            if (expected === "throws") {
                expect(() => bound.stringifyJSON(box)).toThrow(RangeError);
                return;
            }

            expect(bound.stringifyJSON(box)).toBe(expected);
        },
    );
});
