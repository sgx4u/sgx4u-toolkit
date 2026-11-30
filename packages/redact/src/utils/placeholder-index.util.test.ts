import { describe, expect, it } from "vitest";
import {
    findPlaceholderAt,
    indexPlaceholders,
    isPlaceholderPrefix,
} from "./placeholder-index.util.js";

describe("findPlaceholderAt", () => {
    const index = indexPlaceholders(["<A_1>", "<A_10>", "[x]"]);

    it("returns the longest placeholder that starts at the position", () => {
        expect(findPlaceholderAt({ index, text: "<A_10>", position: 0 })).toBe(
            "<A_10>",
        );
        expect(findPlaceholderAt({ index, text: "<A_1>0", position: 0 })).toBe(
            "<A_1>",
        );
    });

    it("returns undefined for no match, a cut-off placeholder, or an unknown first character", () => {
        expect(findPlaceholderAt({ index, text: "<A_2>", position: 0 })).toBe(
            undefined,
        );
        expect(findPlaceholderAt({ index, text: "<A_1", position: 0 })).toBe(
            undefined,
        );
        expect(findPlaceholderAt({ index, text: "zz", position: 1 })).toBe(
            undefined,
        );
    });

    it("finds a placeholder that is not at the start", () => {
        expect(findPlaceholderAt({ index, text: "ab[x]", position: 2 })).toBe(
            "[x]",
        );
    });
});

describe("isPlaceholderPrefix", () => {
    const index = indexPlaceholders(["<B_2>", "<A_1>"]);

    it("is true for any start of a placeholder, including the whole one", () => {
        expect(isPlaceholderPrefix({ index, text: "<" })).toBe(true);
        expect(isPlaceholderPrefix({ index, text: "<A_" })).toBe(true);
        expect(isPlaceholderPrefix({ index, text: "<B_2>" })).toBe(true);
    });

    it("is false for text that starts no placeholder", () => {
        expect(isPlaceholderPrefix({ index, text: "<C" })).toBe(false);
        expect(isPlaceholderPrefix({ index, text: "<B_2>x" })).toBe(false);
        expect(
            isPlaceholderPrefix({ index: indexPlaceholders([]), text: "<" }),
        ).toBe(false);
    });
});
