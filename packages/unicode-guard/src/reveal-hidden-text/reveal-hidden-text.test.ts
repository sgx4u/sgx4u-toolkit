import { describe, expect, it } from "vitest";
import { revealHiddenText } from "../index.js";

const englandFlag =
    "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";

function encodeTagMessage(message: string): string {
    return [...message]
        .map((character) =>
            String.fromCodePoint((character.codePointAt(0) ?? 0) + 0xe0000),
        )
        .join("");
}

describe("revealHiddenText", () => {
    it("round-trips ASCII hidden in tag characters", () => {
        const message = "Hello, world! 123 ~";
        expect(revealHiddenText(`note${encodeTagMessage(message)}end`)).toBe(
            message,
        );
    });

    it("returns undefined when there is no hidden ASCII", () => {
        expect(revealHiddenText("plain")).toBeUndefined();
        expect(revealHiddenText("")).toBeUndefined();
        expect(revealHiddenText(englandFlag)).toBeUndefined();
        expect(revealHiddenText("\u{E0001}\u{E007F}")).toBeUndefined();
    });

    it("ignores tag characters inside an RGI flag and decodes the rest", () => {
        expect(
            revealHiddenText(`${englandFlag}${encodeTagMessage("secret")}`),
        ).toBe("secret");
    });

    it("does not throw for a lone surrogate", () => {
        expect(revealHiddenText("\uD800")).toBeUndefined();
    });

    it("throws TypeError when text is not a string", () => {
        expect(() => revealHiddenText(1 as unknown as string)).toThrow(
            TypeError,
        );
    });
});
