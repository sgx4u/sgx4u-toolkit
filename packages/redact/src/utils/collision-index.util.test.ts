import { describe, expect, it } from "vitest";
import { CollisionIndex } from "./collision-index.util.js";

describe("CollisionIndex", () => {
    it("finds a placeholder anywhere in the starting text", () => {
        const index = new CollisionIndex("a <X_1> b");
        expect(index.includes("<X_1>")).toBe(true);
        expect(index.includes("<X_2>")).toBe(false);
    });

    it("finds a placeholder at the very start and the very end", () => {
        expect(new CollisionIndex("<X_1>").includes("<X_1>")).toBe(true);
        expect(new CollisionIndex("ab<X_1>").includes("<X_1>")).toBe(true);
        expect(new CollisionIndex("<X_1").includes("<X_1>")).toBe(false);
    });

    it("finds text appended after a set was read, including across chunks", () => {
        const index = new CollisionIndex("start <X");
        expect(index.includes("<X_1>")).toBe(false);
        index.append("_");
        index.append("1> end");
        expect(index.includes("<X_1>")).toBe(true);
    });

    it("reads the whole history for a placeholder shape first asked after appends", () => {
        const index = new CollisionIndex("");
        index.append("one <LONGER_");
        index.append("TYPE_1> two");
        expect(index.includes("<LONGER_TYPE_1>")).toBe(true);
    });

    it("keeps a longer shape correct across later chunk boundaries", () => {
        const index = new CollisionIndex("");
        expect(index.includes("<A_1>")).toBe(false);
        expect(index.includes("<LONG_ENTITY_1>")).toBe(false);
        index.append("xx<LONG_EN");
        index.append("TITY_1><A_");
        index.append("1>");
        expect(index.includes("<LONG_ENTITY_1>")).toBe(true);
        expect(index.includes("<A_1>")).toBe(true);
    });

    it("compares placeholders with any first character as plain text", () => {
        const index = new CollisionIndex("cost $1.00 and [.*]");
        expect(index.includes("[.*]")).toBe(true);
        expect(index.includes("[..]")).toBe(false);
        expect(index.includes("$1.00")).toBe(true);
    });
});
