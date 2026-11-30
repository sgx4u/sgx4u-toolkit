import { describe, expect, it } from "vitest";
import { StemCollisionIndex } from "./stem-collision-index.util.js";

function indexOf(chunks: readonly string[]): StemCollisionIndex {
    const index = new StemCollisionIndex(["<EMAIL_ADDRESS_", "<PHONE_NUMBER_"]);
    for (const chunk of chunks) index.append(chunk);
    return index;
}

describe("StemCollisionIndex", () => {
    it("finds a lookalike far behind the tail", () => {
        const index = indexOf(["say <EMAIL_ADDRESS_1> ", "x".repeat(5000)]);
        expect(index.includes("<EMAIL_ADDRESS_1>")).toBe(true);
        expect(index.includes("<EMAIL_ADDRESS_2>")).toBe(false);
        expect(index.includes("<EMAIL_ADDRESS_1")).toBe(true);
    });

    it("finds a lookalike split across chunks, including inside the stem", () => {
        const index = indexOf([
            "a <EMAIL_ADD",
            "RESS_",
            "12> b",
            "y".repeat(100),
        ]);
        expect(index.includes("<EMAIL_ADDRESS_12>")).toBe(true);
        expect(index.includes("<EMAIL_ADDRESS_1>")).toBe(false);
    });

    it("finds a lookalike still in the tail", () => {
        expect(
            indexOf(["end <PHONE_NUMBER_3>"]).includes("<PHONE_NUMBER_3>"),
        ).toBe(true);
    });

    it("finds back-to-back lookalikes", () => {
        const index = indexOf([
            "<EMAIL_ADDRESS_1><EMAIL_ADDRESS_2>",
            "z".repeat(100),
        ]);
        expect(index.includes("<EMAIL_ADDRESS_1>")).toBe(true);
        expect(index.includes("<EMAIL_ADDRESS_2>")).toBe(true);
    });

    it("checks a placeholder that matches no stem against the tail only", () => {
        const index = indexOf(["[[X]] ", "w".repeat(5000)]);
        expect(index.includes("[[X]]")).toBe(false);
        expect(indexOf(["recent [[X]]"]).includes("[[X]]")).toBe(true);
    });

    it("keeps memory to the tail when nothing looks like a placeholder", () => {
        const index = indexOf(["v".repeat(100_000)]);
        expect(index.includes("<EMAIL_ADDRESS_1>")).toBe(false);
    });
});
