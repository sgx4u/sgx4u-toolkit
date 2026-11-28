import { describe, expect, it } from "vitest";
import { createEmptyObject } from "./create-empty-object.js";
import type { CreateEmptyObjectArgumentsType } from "./create-empty-object.type.js";

describe("createEmptyObject", () => {
    it("creates a null-prototype object when called with no argument", () => {
        const object = createEmptyObject();
        expect(Object.getPrototypeOf(object)).toBeNull();
        expect(Object.keys(object)).toEqual([]);
    });

    it("uses an explicit null prototype", () => {
        expect(
            Object.getPrototypeOf(createEmptyObject({ prototype: null })),
        ).toBe(null);
    });

    it("uses an object prototype", () => {
        const prototype = { kind: "base" };
        const object = createEmptyObject({ prototype });
        expect(Object.getPrototypeOf(object)).toBe(prototype);
        expect(Object.keys(object)).toEqual([]);
    });

    it("accepts a function prototype", () => {
        function Base(): void {}
        const object = createEmptyObject({ prototype: Base });
        expect(Object.getPrototypeOf(object)).toBe(Base);
    });

    it("throws when prototype is a primitive", () => {
        const createEmptyObjectArguments = {
            prototype: "no",
        } as unknown as CreateEmptyObjectArgumentsType;
        expect(() => createEmptyObject(createEmptyObjectArguments)).toThrow(
            TypeError,
        );
        expect(() => createEmptyObject(createEmptyObjectArguments)).toThrow(
            /prototype/,
        );
    });

    it("throws when the argument is not the options object", () => {
        const createEmptyObjectArguments = {
            prototype: null,
            extra: 1,
        } as unknown as CreateEmptyObjectArgumentsType;
        expect(() => createEmptyObject(createEmptyObjectArguments)).toThrow(
            TypeError,
        );
        expect(() =>
            createEmptyObject(1 as unknown as CreateEmptyObjectArgumentsType),
        ).toThrow(TypeError);
    });
});
