import { describe, expect, it } from "vitest";
import { createBigIntRange } from "../index.js";

describe("createBigIntRange", () => {
    it("covers the documented behavior", () => {
        expect(createBigIntRange({ start: 0n, end: 3n })).toEqual([0n, 1n, 2n]);
        expect(createBigIntRange({ start: 3n, end: 0n, step: -1n })).toEqual([
            3n,
            2n,
            1n,
        ]);
        expect(() =>
            createBigIntRange({ start: 0n, end: 2n, step: 0n }),
        ).toThrow(RangeError);
        expect(() =>
            createBigIntRange({ start: 0n, end: 2n, step: -1n }),
        ).toThrow(RangeError);
    });
});

describe("createBigIntRange validation and limits", () => {
    it("throws a RangeError for a range above one million values", () => {
        expect(() => createBigIntRange({ start: 0n, end: 1_000_002n })).toThrow(
            RangeError,
        );
    }, 60_000);

    it.each([
        { scenario: "a zero step", options: { start: 0n, end: 5n, step: 0n } },
        {
            scenario: "a negative step going up",
            options: { start: 0n, end: 5n, step: -1n },
        },
        {
            scenario: "a positive step going down",
            options: { start: 5n, end: 0n, step: 1n },
        },
    ])("throws a RangeError for $scenario", ({ options }) => {
        expect(() => createBigIntRange(options)).toThrow(RangeError);
    });

    it("counts down with a negative step", () => {
        expect(createBigIntRange({ start: 3n, end: 0n, step: -1n })).toEqual([
            3n,
            2n,
            1n,
        ]);
    });
});

describe("createBigIntRange with invalid bounds", () => {
    it("throws a RangeError for a start above the end", () => {
        expect(() => createBigIntRange({ start: 3n, end: 0n })).toThrow(
            RangeError,
        );
    });
});
