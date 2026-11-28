import { describe, expect, it } from "vitest";
import { joinCaseWords } from "./case-join.util.js";
import { measureDisplayWidth } from "./display-width.util.js";
import {
    decodeBase64Bytes,
    domainFromPunycode,
    domainToPunycode,
    encodeBase64Bytes,
    encodeUtf8,
    decodeUtf8,
} from "./encoding.util.js";
import { pluralForm, singularForm } from "./inflection.util.js";
import { splitIntoWords } from "./words.util.js";

describe("core helpers", () => {
    it("round-trips base64 and punycode", () => {
        for (const sample of ["", "a", "hello", "😀", "münchen"]) {
            const bytes = encodeUtf8(sample);
            const standard = encodeBase64Bytes({ bytes, urlSafe: false });
            const url = encodeBase64Bytes({ bytes, urlSafe: true });
            expect(
                decodeUtf8(
                    decodeBase64Bytes({ value: standard, urlSafe: false }) ??
                        new Uint8Array(),
                ),
            ).toBe(sample);
            expect(
                decodeUtf8(
                    decodeBase64Bytes({ value: url, urlSafe: true }) ??
                        new Uint8Array(),
                ),
            ).toBe(sample);
        }
        expect(domainToPunycode("münchen.de")).toBe("xn--mnchen-3ya.de");
        expect(domainFromPunycode("xn--mnchen-3ya.de")).toBe("münchen.de");
    });

    it("splits case words", () => {
        const split = (value: string, merge = false) =>
            splitIntoWords({
                value,
                options: { mergeAmbiguousCharacters: merge },
            });
        expect(split("XMLHttpRequest")).toEqual(["XML", "Http", "Request"]);
        expect(
            joinCaseWords({
                words: split("XMLHttpRequest"),
                caseName: "kebab",
                locale: undefined,
                keepConsecutiveUppercase: false,
            }),
        ).toBe("xml-http-request");
        expect(
            joinCaseWords({
                words: split("XMLHttpRequest"),
                caseName: "pascal",
                locale: undefined,
                keepConsecutiveUppercase: false,
            }),
        ).toBe("XmlHttpRequest");
        expect(
            joinCaseWords({
                words: split("XMLHttpRequest"),
                caseName: "pascal",
                locale: undefined,
                keepConsecutiveUppercase: true,
            }),
        ).toBe("XMLHttpRequest");
        expect(
            joinCaseWords({
                words: split("userID"),
                caseName: "camel",
                locale: undefined,
                keepConsecutiveUppercase: false,
            }),
        ).toBe("userId");
        expect(
            joinCaseWords({
                words: split("userID"),
                caseName: "camel",
                locale: undefined,
                keepConsecutiveUppercase: true,
            }),
        ).toBe("userID");
        expect(
            joinCaseWords({
                words: split("v1.2"),
                caseName: "snake",
                locale: undefined,
                keepConsecutiveUppercase: false,
            }),
        ).toBe("v_1_2");
        expect(
            joinCaseWords({
                words: split("V1.2", true),
                caseName: "camel",
                locale: undefined,
                keepConsecutiveUppercase: false,
            }),
        ).toBe("v12");
        expect(split("__typename")).toEqual(["typename"]);
        expect(
            measureDisplayWidth({ value: "あ", countAnsiEscapeCodes: false }),
        ).toBe(2);
        expect(
            measureDisplayWidth({ value: "👨‍👩‍👧‍👦", countAnsiEscapeCodes: false }),
        ).toBe(2);
        expect(pluralForm("city")).toBe("cities");
        expect(singularForm("buses")).toBe("bus");
        expect(singularForm("bus")).toBe("bus");
        expect(pluralForm("index")).toBe("indexes");
        expect(pluralForm("sheep")).toBe("sheep");
    });
});
