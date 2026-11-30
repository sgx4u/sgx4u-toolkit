import { describe, expect, it, vi } from "vitest";
import { randomIntegerSecure } from "../index.js";

describe("randomIntegerSecure", () => {
    it("covers the documented behavior", () => {
        const value = randomIntegerSecure({ lower: 1, upper: 3 });
        expect(value).toBeGreaterThanOrEqual(1);
        expect(value).toBeLessThanOrEqual(3);
        expect(() => randomIntegerSecure({ lower: 4, upper: 1 })).toThrow(
            RangeError,
        );
    });
});

describe("randomIntegerSecure rejection sampling", () => {
    it("draws again when the sample falls in the uneven tail", () => {
        const draws = [
            [0xffffffff, 0xffffffff],
            [0, 1],
        ];
        const getRandomValues = vi.fn((view: Uint32Array) => {
            const next = draws.shift() ?? [0, 0];
            view.set(next);
            return view;
        });
        vi.stubGlobal("crypto", { getRandomValues });
        try {
            expect(randomIntegerSecure({ lower: 10, upper: 12 })).toBe(11);
            expect(getRandomValues).toHaveBeenCalledTimes(2);
        } finally {
            vi.unstubAllGlobals();
        }
    });
});

describe("randomIntegerSecure without a crypto implementation", () => {
    it("throws a TypeError when globalThis.crypto is missing", () => {
        const descriptor = Object.getOwnPropertyDescriptor(
            globalThis,
            "crypto",
        );
        Object.defineProperty(globalThis, "crypto", {
            configurable: true,
            value: undefined,
        });
        try {
            expect(() => randomIntegerSecure({ lower: 0, upper: 1 })).toThrow(
                new TypeError(
                    'randomIntegerSecure: expected "crypto.getRandomValues" to be a function, but received undefined.',
                ),
            );
        } finally {
            if (descriptor === undefined) {
                delete (globalThis as { crypto?: unknown }).crypto;
            } else {
                Object.defineProperty(globalThis, "crypto", descriptor);
            }
        }
    });
});

describe("randomIntegerSecure with a crypto object that cannot produce values", () => {
    it("throws a TypeError when getRandomValues is missing", () => {
        vi.stubGlobal("crypto", { getRandomValues: 1 });
        try {
            expect(() => randomIntegerSecure({ lower: 0, upper: 1 })).toThrow(
                TypeError,
            );
            expect(() => randomIntegerSecure({ lower: 0, upper: 1 })).toThrow(
                'randomIntegerSecure: expected "crypto.getRandomValues" to be a function, but received 1.',
            );
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
