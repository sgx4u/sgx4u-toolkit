import { isAadhaar } from "@sgx4u/india";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    aadhaarDetector,
    AwsAccessKeyIdDetector,
    creditCardDetector,
    createRedactor,
    emailDetector,
    InPhoneNumberDetector,
    IpAddressDetector,
    JwtDetector,
    PanDetector,
    redact,
    restore,
} from "./index.js";
import type {
    RedactionDetectorType,
    RedactionVaultType,
    RedactResultType,
} from "./index.js";
import {
    createRedactionStream,
    createRestorationStream,
} from "./stream/index.js";
import type { CreateRedactionStreamArgumentsType } from "./stream/index.js";

const propertyParameters = { numRuns: 60, seed: 20261130 };
const streamPropertyParameters = { numRuns: 40, seed: 20261130 };

// Fake secrets are assembled at run time, so the repository never holds a
// string that a secret scanner would flag.
const join = (...parts: string[]): string => parts.join("");

function withAadhaarCheckDigit(firstElevenDigits: string): string {
    for (let digit = 0; digit <= 9; digit += 1) {
        const candidate = `${firstElevenDigits}${String(digit)}`;
        if (isAadhaar(candidate)) return candidate;
    }
    throw new Error("No check digit found.");
}

const validAadhaar = withAadhaarCheckDigit("23412341234");
const JwtHeader = join("ey", "JhbGciOiJIUzI1NiJ9");
const fakeJwt = [
    JwtHeader,
    join("ey", "JzdWIiOiIxMjM0NTY3ODkwIn0"),
    "a".repeat(43),
].join(".");

/** Values every built-in detector should find, plus near misses. */
const sensitiveFragments = [
    "jane@example.com",
    "j.doe+tag@mail.example.org",
    "+44 20 7946 0958",
    "020 7946 0018",
    "(202) 555-0143",
    "+1 202 555 0199",
    "9876543210",
    "+91 98765 43210",
    "07700 900123",
    "030 23125000",
    "+33 1 99 00 12 34",
    "0491 570 156",
    "4111 1111 1111 1111",
    "4111111111111111",
    "5500-0000-0000-0004",
    validAadhaar,
    `${validAadhaar.slice(0, 4)} ${validAadhaar.slice(4, 8)} ${validAadhaar.slice(8)}`,
    "ABCPD1234F",
    "jane.doe@okaxis",
    "192.0.2.1",
    "2001:db8::1",
    join("AKIA", "IOSFODNN7", "EXAMPLE"),
    join("ghp", "_", "a".repeat(36)),
    join("sk", "_test_", "b".repeat(24)),
    join("AI", "za", "c".repeat(35)),
    fakeJwt,
    [
        join("-----", "BEGIN PRIVATE KEY-----"),
        "A".repeat(70),
        join("-----", "END PRIVATE KEY-----"),
    ].join("\n"),
    join("-----", "BEGIN RSA PRIVATE KEY-----"),
    "ey",
    "e",
    ".",
];
const separatorFragments = [
    " ",
    "\n",
    ", ",
    ". ",
    "-",
    "(",
    ")",
    "+",
    "@",
    ":",
    "'",
    '"',
    "\t",
    // Ends that gitleaks' terminator did not accept, and an escaped
    // newline as JSON writes it, which a secret may now start after.
    "&",
    "/",
    "=",
    "\\n",
    "\\",
];
const placeholderLookalikes = [
    "<EMAIL_ADDRESS_1>",
    "<PHONE_NUMBER_2>",
    "<IN_PAN_1",
    "<",
];

function textFrom(fragments: readonly string[]): fc.Arbitrary<string> {
    return fc
        .array(
            fc.oneof(
                fc.constantFrom(...fragments),
                fc.constantFrom(...separatorFragments),
                fc.string({ maxLength: 6 }),
            ),
            { maxLength: 24 },
        )
        .map((parts) => parts.join(""));
}

const textArbitrary = textFrom([
    ...sensitiveFragments,
    ...placeholderLookalikes,
]);
const textWithoutLookalikes = textFrom(sensitiveFragments);

/** Splits `text` at the given positions, which may repeat or exceed it. */
function splitAt(text: string, positions: readonly number[]): string[] {
    const cuts = [
        ...new Set(positions.map((position) => position % (text.length + 1))),
    ].sort((first, second) => first - second);
    const chunks: string[] = [];
    let start = 0;
    for (const cut of cuts) {
        chunks.push(text.slice(start, cut));
        start = cut;
    }
    chunks.push(text.slice(start));
    return chunks;
}

async function pipeChunks(
    stream: TransformStream<string, string>,
    chunks: readonly string[],
): Promise<string> {
    const reading = (async () => {
        const outputChunks: string[] = [];
        for await (const chunk of stream.readable) outputChunks.push(chunk);
        return outputChunks;
    })();
    const writer = stream.writable.getWriter();
    for (const chunk of chunks) await writer.write(chunk);
    await writer.close();
    return (await reading).join("");
}

async function redactThroughStream(
    chunks: readonly string[],
    options: CreateRedactionStreamArgumentsType = {},
): Promise<{ text: string; vault: RedactionVaultType }> {
    const { stream, vault } = createRedactionStream(options);
    return { text: await pipeChunks(stream, chunks), vault };
}

function expectConsistentFindings(
    text: string,
    result: RedactResultType,
): void {
    let previousEnd = 0;
    let shift = 0;
    for (const finding of result.findings) {
        expect(Object.keys(finding).sort()).toEqual([
            "end",
            "entityType",
            "placeholder",
            "start",
        ]);
        expect(finding.start).toBeGreaterThanOrEqual(previousEnd);
        expect(finding.end).toBeGreaterThan(finding.start);
        expect(
            result.text.slice(
                finding.start + shift,
                finding.start + shift + finding.placeholder.length,
            ),
        ).toBe(finding.placeholder);
        shift += finding.placeholder.length - (finding.end - finding.start);
        previousEnd = finding.end;
    }
    expect(result.text.length).toBe(text.length + shift);
}

describe("invariants", () => {
    it("restore puts back exactly the redacted text, across turns", () => {
        fc.assert(
            fc.property(textArbitrary, textArbitrary, (first, second) => {
                const firstTurn = redact({ text: first });
                expect(
                    restore({ text: firstTurn.text, vault: firstTurn.vault }),
                ).toBe(first);

                const secondTurn = redact({
                    text: second,
                    vault: firstTurn.vault,
                });
                expect(
                    restore({ text: secondTurn.text, vault: secondTurn.vault }),
                ).toBe(second);
                expect(
                    restore({ text: firstTurn.text, vault: secondTurn.vault }),
                ).toBe(first);
            }),
            propertyParameters,
        );
    });

    it("gives the same value the same placeholder and keeps findings consistent with the output", () => {
        fc.assert(
            fc.property(textArbitrary, (text) => {
                const result = redact({ text });
                expectConsistentFindings(text, result);

                const seen = new Map<string, string>();
                for (const finding of result.findings) {
                    const value = text.slice(finding.start, finding.end);
                    expect(seen.get(value) ?? finding.placeholder).toBe(
                        finding.placeholder,
                    );
                    seen.set(value, finding.placeholder);
                    expect(text.includes(finding.placeholder)).toBe(false);
                }
            }),
            propertyParameters,
        );
    });

    it("records nothing and keeps findings consistent with style mask", () => {
        fc.assert(
            fc.property(textArbitrary, (text) => {
                const result = redact({ text, style: "mask" });
                expectConsistentFindings(text, result);
                expect(result.vault).toEqual({
                    originalValuesByPlaceholder: {},
                    lastIndexByEntityType: {},
                });
            }),
            propertyParameters,
        );
    });

    it("streams to the same text and vault as redact for any split", async () => {
        await fc.assert(
            fc.asyncProperty(
                textWithoutLookalikes,
                fc.array(fc.nat(), { maxLength: 12 }),
                fc.constantFrom("placeholder" as const, "mask" as const),
                async (text, positions, style) => {
                    const expected = redact({ text, style });
                    const streamed = await redactThroughStream(
                        splitAt(text, positions),
                        { style },
                    );
                    expect(streamed.text).toBe(expected.text);
                    expect(streamed.vault).toEqual(expected.vault);
                },
            ),
            streamPropertyParameters,
        );
    });

    it("streams to the same text as redact with a small holdBack for single-character chunks of short values", async () => {
        await fc.assert(
            fc.asyncProperty(textWithoutLookalikes, async (text) => {
                const detectors = [emailDetector, PanDetector];
                const expected = redact({ text, detectors });
                const streamed = await redactThroughStream([...text], {
                    detectors,
                });
                expect(streamed.text).toBe(expected.text);
            }),
            streamPropertyParameters,
        );
    });

    it("round-trips through restore for any split and any held-text cap", async () => {
        await fc.assert(
            fc.asyncProperty(
                textWithoutLookalikes,
                fc.array(fc.nat(), { maxLength: 12 }),
                fc.integer({ min: 0, max: 400 }),
                async (text, positions, maximumHeldLength) => {
                    const streamed = await redactThroughStream(
                        splitAt(text, positions),
                        { maximumHeldLength },
                    );
                    expect(
                        restore({ text: streamed.text, vault: streamed.vault }),
                    ).toBe(text);
                },
            ),
            streamPropertyParameters,
        );
    });

    it("restores through a stream exactly as restore does for any split", async () => {
        await fc.assert(
            fc.asyncProperty(
                textArbitrary,
                textArbitrary,
                fc.array(fc.nat(), { maxLength: 12 }),
                async (source, reply, positions) => {
                    const { text, vault } = redact({ text: source });
                    const modelReply = `${reply}${text}${reply}`;
                    const restored = await pipeChunks(
                        createRestorationStream({ vault }),
                        splitAt(modelReply, positions),
                    );
                    expect(restored).toBe(restore({ text: modelReply, vault }));
                },
            ),
            streamPropertyParameters,
        );
    });

    it.each<[string, RedactionDetectorType, fc.Arbitrary<string>]>([
        [
            "a card number that fails the Luhn check",
            creditCardDetector,
            fc.constantFrom(
                "4111 1111 1111 1112",
                "4111111111111113",
                "5500-0000-0000-0005",
            ),
        ],
        [
            "an Aadhaar number that fails the Verhoeff check",
            aadhaarDetector,
            fc
                .integer({ min: 1, max: 9 })
                .map(
                    (step) =>
                        `${validAadhaar.slice(0, 11)}${String((Number(validAadhaar.at(-1)) + step) % 10)}`,
                ),
        ],
        [
            "a PAN with an unknown holder type",
            PanDetector,
            fc.constantFrom("ABCDD1234F", "ABCXZ9999Q"),
        ],
        [
            "an IPv4 address with an octet over 255",
            IpAddressDetector,
            fc
                .integer({ min: 256, max: 999 })
                .map((octet) => `192.0.2.${String(octet)}`),
        ],
        [
            "a JWT-shaped token with a character a JWT never has",
            JwtDetector,
            fc
                .constantFrom("/", "\\", "=")
                .map((character) =>
                    [
                        JwtHeader,
                        join("ey", "JzdWIiOiIx", character, "MjM0NTY3ODkwIn0"),
                        "a".repeat(43),
                    ].join("."),
                ),
        ],
        [
            "an AWS example or low-entropy key ID",
            AwsAccessKeyIdDetector,
            fc.constantFrom(
                join("AKIA", "IOSFODNN7", "EXAMPLE"),
                join("ASIA", "EXAMPLE", "Q3MZ7TBXW"),
                join("AKIA", "A".repeat(16)),
                join("ABIA", "AB".repeat(8)),
            ),
        ],
        [
            "an Indian mobile number that starts with 5",
            InPhoneNumberDetector,
            fc.constantFrom("5876543210", "+91 58765 43210"),
        ],
    ])("never redacts %s", (_label, detector, invalidValue) => {
        fc.assert(
            fc.property(
                invalidValue,
                fc.constantFrom(" ", "\n", ", ", "'"),
                fc.stringMatching(/^[a-z ]{0,12}$/),
                (value, separator, words) => {
                    const text = `${words}${separator}${value}${separator}${words}`;
                    const result = redact({ text, detectors: [detector] });
                    expect(result.text).toBe(text);
                    expect(result.findings).toEqual([]);
                },
            ),
            propertyParameters,
        );
    });

    it("is deterministic and never changes its arguments", () => {
        fc.assert(
            fc.property(textArbitrary, textArbitrary, (first, second) => {
                const { vault } = redact({ text: first });
                const vaultBefore = structuredClone(vault);
                const detectors = [
                    "email",
                    "phone",
                    creditCardDetector,
                ] as const;
                const argumentsObject = {
                    text: second,
                    vault,
                    detectors: [...detectors],
                };
                const argumentsBefore = structuredClone({
                    ...argumentsObject,
                    detectors: undefined,
                });

                const once = redact(argumentsObject);
                const twice = redact(argumentsObject);
                expect(twice).toEqual(once);
                expect(vault).toEqual(vaultBefore);
                expect(argumentsObject.detectors).toEqual([...detectors]);
                expect({ ...argumentsObject, detectors: undefined }).toEqual(
                    argumentsBefore,
                );

                const redactor = createRedactor({ detectors: [...detectors] });
                expect(redactor.redact({ text: second, vault })).toEqual(once);
                expect(restore({ text: once.text, vault: once.vault })).toBe(
                    restore({ text: once.text, vault: once.vault }),
                );
            }),
            propertyParameters,
        );
    });

    it("never throws for any string, in any style, with any vault it produced", () => {
        fc.assert(
            fc.property(
                fc.oneof(
                    fc.string({ unit: "binary" }),
                    fc.string({ unit: "grapheme" }),
                    textArbitrary,
                ),
                (text) => {
                    const placeholders = redact({ text });
                    redact({ text, style: "mask" });
                    restore({ text, vault: placeholders.vault });
                    restore({
                        text: placeholders.text,
                        vault: placeholders.vault,
                    });
                },
            ),
            { ...propertyParameters, numRuns: 200 },
        );
    });

    it("never errors a stream for any string", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.string({ unit: "binary" }),
                fc.array(fc.nat(), { maxLength: 6 }),
                async (text, positions) => {
                    const chunks = splitAt(text, positions);
                    const { text: redacted, vault } =
                        await redactThroughStream(chunks);
                    await pipeChunks(
                        createRestorationStream({ vault }),
                        splitAt(redacted, positions),
                    );
                },
            ),
            streamPropertyParameters,
        );
    });
});

/** Fastest time in milliseconds of `run` over a few repetitions, the least noisy measure. */
function fastestTime(run: () => unknown): number {
    const times: number[] = [];
    for (let repetition = 0; repetition < 3; repetition += 1) {
        const start = performance.now();
        run();
        times.push(performance.now() - start);
    }
    return Math.min(...times);
}

async function fastestAsyncTime(run: () => Promise<unknown>): Promise<number> {
    const times: number[] = [];
    for (let repetition = 0; repetition < 3; repetition += 1) {
        const start = performance.now();
        await run();
        times.push(performance.now() - start);
    }
    return Math.min(...times);
}

function chunksOf(text: string, size: number): string[] {
    const chunks: string[] = [];
    for (let index = 0; index < text.length; index += size) {
        chunks.push(text.slice(index, index + size));
    }
    return chunks;
}

// Eight times the input may take at most about eight times as long. The
// bound allows three times that plus a fixed slack, which a quadratic
// algorithm (sixty-four times) still breaks clearly. Timings are the
// fastest of three runs, so a busy machine or a GC pause does not fail
// the test.
const sizeFactor = 8;
const allowedRatio = sizeFactor * 3;
const slackMilliseconds = 100;

const adversarialInputs: [string, (size: number) => string][] = [
    [
        "many emails",
        (size) =>
            Array.from(
                { length: size / 20 },
                (_, index) => `u${String(index)}@example.com`,
            ).join(" "),
    ],
    ["digits and spaces", (size) => "1 ".repeat(size / 2)],
    ["digits and dashes", (size) => "1-".repeat(size / 2)],
    ["at signs", (size) => "a@".repeat(size / 2)],
    ["colons", (size) => "a:".repeat(size / 2)],
    ["dots", (size) => "1.".repeat(size / 2)],
    ["JWT-like headers", (size) => "eyJhbGciOi.".repeat(size / 11)],
    [
        "unterminated PEM headers",
        (size) => join("-----", "BEGIN PRIVATE KEY-----\n").repeat(size / 28),
    ],
    ["secret prefixes", (size) => "sk-ant-".repeat(size / 7)],
    ["placeholder lookalikes", (size) => "<EMAIL_ADDRESS_".repeat(size / 15)],
];

describe("linear time", () => {
    it.each(adversarialInputs)(
        "redact and restore scale linearly with %s",
        (_label, build) => {
            const small = build(10_000);
            const large = build(10_000 * sizeFactor);
            const smallTime = fastestTime(() => {
                const result = redact({ text: small });
                restore({ text: result.text, vault: result.vault });
            });
            const largeTime = fastestTime(() => {
                const result = redact({ text: large });
                restore({ text: result.text, vault: result.vault });
            });
            expect(largeTime).toBeLessThan(
                smallTime * allowedRatio + slackMilliseconds,
            );
        },
    );

    it.each(adversarialInputs)(
        "the streams scale linearly with %s",
        async (_label, build) => {
            const small = build(4_000);
            const large = build(4_000 * sizeFactor);
            const run = async (text: string): Promise<void> => {
                const { text: redacted, vault } = await redactThroughStream(
                    chunksOf(text, 64),
                );
                await pipeChunks(
                    createRestorationStream({ vault }),
                    chunksOf(redacted, 64),
                );
            };
            const smallTime = await fastestAsyncTime(() => run(small));
            const largeTime = await fastestAsyncTime(() => run(large));
            expect(largeTime).toBeLessThan(
                smallTime * allowedRatio + slackMilliseconds,
            );
        },
    );
});
