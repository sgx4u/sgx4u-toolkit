import { describe, expect, it } from "vitest";
import { createLLMJSON, parseLLMJSON } from "../index.js";
import type { StandardSchemaV1 } from "../index.js";

const numberSchema: StandardSchemaV1<unknown, { amount: number }> = {
    "~standard": {
        version: 1,
        vendor: "example",
        validate(value) {
            if (
                typeof value === "object" &&
                value !== null &&
                "amount" in value &&
                typeof value.amount === "number"
            ) {
                return { value: { amount: value.amount } };
            }
            return {
                issues: [
                    { message: "amount must be a number", path: ["amount"] },
                ],
            };
        },
    },
};

describe("parseLLMJSON", () => {
    it("extracts a fenced value and repairs it by default", async () => {
        await expect(
            parseLLMJSON({ text: "```json\n{amount: 1,}\n```" }),
        ).resolves.toEqual({
            value: { amount: 1 },
            complete: true,
            issues: [],
        });
    });

    it("reports a truncated repair as incomplete and can drop a pending number", async () => {
        await expect(parseLLMJSON({ text: '{"amount": 12' })).resolves.toEqual({
            value: { amount: 12 },
            complete: false,
            issues: [],
        });
        await expect(
            parseLLMJSON({ text: '{"amount": 12', partial: true }),
        ).resolves.toEqual({
            value: {},
            complete: false,
            issues: [],
        });
    });

    it("returns undefined when repair is off and the text is not strict JSON", async () => {
        await expect(
            parseLLMJSON({ text: "{amount: 1}", repair: false }),
        ).resolves.toBeUndefined();
        await expect(
            parseLLMJSON({ text: '{"amount": 1', repair: false }),
        ).resolves.toBeUndefined();
        await expect(
            parseLLMJSON({
                text: '{"amount": 1',
                repair: false,
                partial: true,
            }),
        ).resolves.toEqual({
            value: {},
            complete: false,
            issues: [],
        });
    });

    it("validates with a schema and keeps issues when the value does not match", async () => {
        await expect(
            parseLLMJSON({ text: '{"amount": 2}', schema: numberSchema }),
        ).resolves.toEqual({
            value: { amount: 2 },
            complete: true,
            issues: [],
        });
        const rejected = await parseLLMJSON({
            text: '{"amount": "2"}',
            schema: numberSchema,
        });
        expect(rejected?.complete).toBe(true);
        expect(rejected?.issues).toEqual([
            { message: "amount must be a number", path: ["amount"] },
        ]);
    });

    it("awaits an async schema", async () => {
        const schema: StandardSchemaV1<unknown, { amount: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                async validate(value) {
                    return { value: value as { amount: number } };
                },
            },
        };
        await expect(
            parseLLMJSON({ text: '{"amount": 3}', schema }),
        ).resolves.toEqual({
            value: { amount: 3 },
            complete: true,
            issues: [],
        });
    });

    it("accepts a callable schema, the way ArkType exposes one", async () => {
        const schema = Object.assign((value: unknown) => value, {
            "~standard": numberSchema["~standard"],
        });
        await expect(
            parseLLMJSON({ text: '{"amount": 4}', schema }),
        ).resolves.toEqual({
            value: { amount: 4 },
            complete: true,
            issues: [],
        });
        await expect(
            createLLMJSON({ schema }).parseLLMJSON({ text: '{"amount": "x"}' }),
        ).resolves.toMatchObject({ complete: true, issues: expect.any(Array) });
    });

    it("returns undefined when the text holds no JSON value", async () => {
        await expect(
            parseLLMJSON({ text: "no json" }),
        ).resolves.toBeUndefined();
        await expect(
            parseLLMJSON({ text: "True", repair: false }),
        ).resolves.toBeUndefined();
    });

    it.each([
        { text: "true", expected: true, scenario: "a strict literal" },
        { text: " 42 ", expected: 42, scenario: "a number with whitespace" },
        { text: '""', expected: "", scenario: "an empty string" },
        { text: "True", expected: true, scenario: "a Python True" },
        { text: "None", expected: null, scenario: "a Python None" },
        {
            text: "'hello'",
            expected: "hello",
            scenario: "a single-quoted string",
        },
    ])(
        "reads $scenario when there is no object or array",
        async ({ text, expected }) => {
            await expect(parseLLMJSON({ text })).resolves.toEqual({
                value: expected,
                complete: true,
                issues: [],
            });
        },
    );

    it("reads a strict root primitive with repair off", async () => {
        await expect(
            parseLLMJSON({ text: "42", repair: false }),
        ).resolves.toEqual({ value: 42, complete: true, issues: [] });
    });

    it("throws when an option has the wrong type", async () => {
        await expect(
            parseLLMJSON({ text: 1 } as unknown as { text: string }),
        ).rejects.toThrow(TypeError);
        await expect(
            parseLLMJSON({ text: "{}", repair: "yes" as unknown as boolean }),
        ).rejects.toThrow(TypeError);
        await expect(
            parseLLMJSON({ text: "{}", maximumDepth: 0 }),
        ).rejects.toThrow(RangeError);
    });

    it("keeps a complete JSON string that contains a brace or bracket", async () => {
        await expect(parseLLMJSON({ text: '"{"' })).resolves.toEqual({
            value: "{",
            complete: true,
            issues: [],
        });
        await expect(parseLLMJSON({ text: '"["' })).resolves.toEqual({
            value: "[",
            complete: true,
            issues: [],
        });
        await expect(
            parseLLMJSON({ text: '  "foo [bar] {baz}"  ' }),
        ).resolves.toEqual({
            value: "foo [bar] {baz}",
            complete: true,
            issues: [],
        });
        await expect(
            createLLMJSON().parseLLMJSON({ text: '"{"' }),
        ).resolves.toEqual({
            value: "{",
            complete: true,
            issues: [],
        });
    });
});

describe("createLLMJSON", () => {
    it("binds defaults and lets one call replace them", async () => {
        const parser = createLLMJSON({ schema: numberSchema, partial: true });
        await expect(
            parser.parseLLMJSON({ text: '{"amount": 4}' }),
        ).resolves.toEqual({
            value: { amount: 4 },
            complete: true,
            issues: [],
        });
        await expect(
            parser.parseLLMJSON({ text: '{"amount": 12', partial: false }),
        ).resolves.toMatchObject({ value: { amount: 12 }, complete: false });

        const root = await parseLLMJSON({ text: "{amount: 1}" });
        expect(root?.value).toEqual({ amount: 1 });
    });

    it("ignores an explicit undefined option and keeps the bound default", async () => {
        const parser = createLLMJSON({ partial: true, repair: true });
        await expect(
            parser.parseLLMJSON({
                text: '{"a": 12',
                partial: undefined,
                repair: undefined,
            } as unknown as Parameters<typeof parser.parseLLMJSON>[0]),
        ).resolves.toMatchObject({ value: {}, complete: false });
    });

    it("does not share mutable state between instances", async () => {
        const first = createLLMJSON({ partial: true });
        const second = createLLMJSON({ partial: false });
        await expect(
            first.parseLLMJSON({ text: '{"a": 12' }),
        ).resolves.toMatchObject({
            value: {},
        });
        await expect(
            second.parseLLMJSON({ text: '{"a": 12' }),
        ).resolves.toMatchObject({
            value: { a: 12 },
        });
    });

    it("throws at creation when a default is invalid", () => {
        expect(() => createLLMJSON({ maximumDepth: 0 })).toThrow(RangeError);
        expect(() =>
            createLLMJSON({ repair: 1 as unknown as boolean }),
        ).toThrow(TypeError);
        expect(() => createLLMJSON([] as unknown as object)).toThrow(TypeError);
    });
});
