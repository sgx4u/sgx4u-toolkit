import { afterEach, describe, expect, it, vi } from "vitest";
import { scriptPattern } from "./script-pattern.util.js";

const scriptsAddedInUnicode17 = [
    "Beria_Erfe",
    "Sidetic",
    "Tai_Yo",
    "Tolong_Siki",
];

class RegExpWithUnicode16 extends RegExp {
    constructor(source: string | RegExp, flags?: string) {
        const text = String(source);
        if (scriptsAddedInUnicode17.some((name) => text.includes(name))) {
            throw new SyntaxError(`Invalid property name in ${text}`);
        }
        super(source, flags);
    }
}

describe("scriptPattern", () => {
    it("returns the property escape for a known script and caches it", () => {
        const latin = scriptPattern("Script", "Latin");
        expect(latin?.test("a")).toBe(true);
        expect(latin?.test("\u0430")).toBe(false);
        expect(scriptPattern("Script", "Latin")).toBe(latin);
        expect(scriptPattern("Script_Extensions", "Latin")).not.toBe(latin);
    });

    it("returns undefined for a script the engine does not know", () => {
        expect(scriptPattern("Script", "Not_A_Script")).toBeUndefined();
        expect(scriptPattern("Script", "Not_A_Script")).toBeUndefined();
    });
});

describe("an engine whose Unicode data predates Unicode 17.0", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    async function importWithUnicode16() {
        vi.resetModules();
        vi.stubGlobal("RegExp", RegExpWithUnicode16);
        const guard = await import("../index.js");
        const confusables = await import("../confusables/index.js");
        return { guard, confusables };
    }

    it("still guards text and keeps a directional mark in right-to-left text", async () => {
        const { guard } = await importWithUnicode16();
        expect(guard.stripHiddenCharacters("a\u200Bb")).toBe("ab");
        expect(guard.stripHiddenCharacters("\u0645\u200B\u200E")).toBe(
            "\u0645\u200E",
        );
        expect(guard.stripHiddenCharacters("a\u200E")).toBe("a");
    });

    it("still applies the joiner rules, which read each character's script", async () => {
        const { guard } = await importWithUnicode16();
        expect(guard.stripHiddenCharacters("\u0645\u200C\u0646")).toBe(
            "\u0645\u200C\u0646",
        );
        expect(guard.stripHiddenCharacters("a\u200Cb")).toBe("ab");
    });

    it("still resolves scripts", async () => {
        const { confusables } = await importWithUnicode16();
        expect(confusables.getScripts("abc")).toEqual(["Latin"]);
        expect(confusables.isMixedScript("p\u0430ypal")).toBe(true);
        expect(
            confusables.areConfusable({ first: "a", second: "\u0430" }),
        ).toBe(true);
    });
});
