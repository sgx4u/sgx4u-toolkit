import { describe, expect, it } from "vitest";
import {
    anthropicApiKeyDetector,
    AwsAccessKeyIdDetector,
    GitHubTokenDetector,
    googleApiKeyDetector,
    JwtDetector,
    openAiApiKeyDetector,
    privateKeyDetector,
    redact,
    slackTokenDetector,
    slackWebhookUrlDetector,
    stripeApiKeyDetector,
} from "../index.js";
import type { RedactionDetectorType } from "../index.js";

// Every fake secret is assembled at run time, so the repository never
// holds a string that a secret scanner would flag.
const join = (...parts: string[]): string => parts.join("");
const openAiMarker = join("T3Blbk", "FJ");
const fakeSecrets = {
    openAiProject: join(
        "sk-",
        "proj-",
        "a".repeat(74),
        openAiMarker,
        "b".repeat(74),
    ),
    openAiLegacy: join("sk-", "A".repeat(20), openAiMarker, "B".repeat(20)),
    anthropic: join("sk-ant-", "api03-", "a".repeat(93), "AA"),
    anthropicAdmin: join("sk-ant-", "admin01-", "a".repeat(93), "AA"),
    // Made up, base 32, and above the entropy threshold.
    AWS: join("AKIA", "Q3MZ7TBX", "WK2RNV5D"),
    GitHubPersonal: join("ghp", "_", "a".repeat(36)),
    GitHubFineGrained: join("github", "_pat_", "a".repeat(82)),
    stripe: join("sk", "_test_", "a".repeat(24)),
    slackBot: join(
        "xox",
        "b-",
        "1".repeat(12),
        "-",
        "2".repeat(12),
        "-",
        "a".repeat(24),
    ),
    slackUser: join(
        "xox",
        "p-",
        ["1", "2", "3"].map((digit) => digit.repeat(12)).join("-"),
        "-",
        "a".repeat(32),
    ),
    slackApp: join(
        "xa",
        "pp-1-",
        "A1B2C3",
        "-",
        "1234567890",
        "-",
        "a".repeat(20),
    ),
    slackWebhook: join(
        "https://",
        "hooks.slack",
        ".com/services/",
        "T00000000/B00000000/",
        "X".repeat(24),
    ),
    google: join("AI", "za", "a".repeat(35)),
    JWT: [
        join("ey", "JhbGciOiJIUzI1NiJ9"),
        join("ey", "JzdWIiOiIxMjM0NTY3ODkwIn0"),
        "a".repeat(43),
    ].join("."),
    privateKey: [
        join("-----", "BEGIN RSA PRIVATE KEY-----"),
        "A".repeat(64),
        join("-----", "END RSA PRIVATE KEY-----"),
    ].join("\n"),
};

function findValues(detector: RedactionDetectorType, text: string): string[] {
    return [...detector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("secret detectors", () => {
    it.each([
        {
            detector: openAiApiKeyDetector,
            value: fakeSecrets.openAiProject,
            scenario: "an OpenAI project key",
        },
        {
            detector: openAiApiKeyDetector,
            value: fakeSecrets.openAiLegacy,
            scenario: "a legacy OpenAI key",
        },
        {
            detector: anthropicApiKeyDetector,
            value: fakeSecrets.anthropic,
            scenario: "an Anthropic API key",
        },
        {
            detector: anthropicApiKeyDetector,
            value: fakeSecrets.anthropicAdmin,
            scenario: "an Anthropic admin key",
        },
        {
            detector: AwsAccessKeyIdDetector,
            value: fakeSecrets.AWS,
            scenario: "an AWS access key ID",
        },
        {
            detector: GitHubTokenDetector,
            value: fakeSecrets.GitHubPersonal,
            scenario: "a GitHub personal access token",
        },
        {
            detector: GitHubTokenDetector,
            value: fakeSecrets.GitHubFineGrained,
            scenario: "a fine-grained GitHub token",
        },
        {
            detector: stripeApiKeyDetector,
            value: fakeSecrets.stripe,
            scenario: "a Stripe test key",
        },
        {
            detector: slackTokenDetector,
            value: fakeSecrets.slackBot,
            scenario: "a Slack bot token",
        },
        {
            detector: slackTokenDetector,
            value: fakeSecrets.slackUser,
            scenario: "a Slack user token",
        },
        {
            detector: slackTokenDetector,
            value: fakeSecrets.slackApp,
            scenario: "a Slack app token",
        },
        {
            detector: slackWebhookUrlDetector,
            value: fakeSecrets.slackWebhook,
            scenario: "a Slack webhook URL",
        },
        {
            detector: googleApiKeyDetector,
            value: fakeSecrets.google,
            scenario: "a Google API key",
        },
        { detector: JwtDetector, value: fakeSecrets.JWT, scenario: "a JWT" },
        {
            detector: privateKeyDetector,
            value: fakeSecrets.privateKey,
            scenario: "a PEM private key block",
        },
    ])("finds $scenario", ({ detector, value }) => {
        expect(findValues(detector, `secret: "${value}"\n`)).toEqual([value]);
    });

    // gitleaks ends these rules at a quote, backtick, whitespace, semicolon,
    // escaped newline, or the end of the text, so a key in a URL query, in
    // parentheses, in markup, or at the end of a sentence was missed.
    const terminatedSecrets = [
        {
            detector: openAiApiKeyDetector,
            value: fakeSecrets.openAiProject,
            scenario: "an OpenAI project key",
        },
        {
            detector: openAiApiKeyDetector,
            value: fakeSecrets.openAiLegacy,
            scenario: "a legacy OpenAI key",
        },
        {
            detector: anthropicApiKeyDetector,
            value: fakeSecrets.anthropic,
            scenario: "an Anthropic key",
        },
        {
            detector: stripeApiKeyDetector,
            value: fakeSecrets.stripe,
            scenario: "a Stripe key",
        },
        {
            detector: googleApiKeyDetector,
            value: fakeSecrets.google,
            scenario: "a Google API key",
        },
        { detector: JwtDetector, value: fakeSecrets.JWT, scenario: "a JWT" },
    ];
    const surroundings = [
        {
            before: "https://x.test/?key=",
            after: "&cb=1",
            place: "a URL query",
        },
        { before: "(", after: ")", place: "parentheses" },
        { before: "<td>", after: "</td>", place: "markup" },
        { before: "key ", after: ".", place: "a sentence" },
        { before: "[", after: "]", place: "a list" },
        { before: "{k:", after: "}", place: "an unquoted object" },
        { before: "key ", after: ", next", place: "a comma list" },
        { before: "key ", after: "!", place: "an exclamation" },
    ];
    it.each(
        terminatedSecrets.flatMap((secret) =>
            surroundings.map((surrounding) => ({ ...secret, ...surrounding })),
        ),
    )("finds $scenario in $place", ({ detector, value, before, after }) => {
        expect(findValues(detector, `${before}${value}${after}`)).toEqual([
            value,
        ]);
    });

    it.each([
        ...terminatedSecrets,
        {
            detector: AwsAccessKeyIdDetector,
            value: fakeSecrets.AWS,
            scenario: "an AWS access key ID",
        },
        {
            detector: slackWebhookUrlDetector,
            value: fakeSecrets.slackWebhook,
            scenario: "a Slack webhook URL",
        },
    ])(
        "finds $scenario right after an escaped newline in a JSON string",
        ({ detector, value }) => {
            // The text holds a backslash and an n, as JSON writes a newline.
            const text = `{"log":"key:\\n${value}\\nnext"}`;
            expect(findValues(detector, text)).toEqual([value]);
        },
    );

    it.each([
        { last: "-", scenario: "a hyphen" },
        { last: "_", scenario: "an underscore" },
    ])("finds an OpenAI project key that ends with $scenario", ({ last }) => {
        const value = join(
            "sk-",
            "proj-",
            "a".repeat(74),
            openAiMarker,
            "b".repeat(73),
            last,
        );
        expect(findValues(openAiApiKeyDetector, `key: ${value}\n`)).toEqual([
            value,
        ]);
    });

    it.each([
        {
            detector: GitHubTokenDetector,
            value: join("ghr", "_", "a".repeat(36)),
            scenario: "a GitHub refresh token",
        },
        {
            detector: slackTokenDetector,
            value: join("xox", "b-", "1".repeat(10), "-", "a".repeat(24)),
            scenario: "a legacy Slack bot token",
        },
        {
            detector: slackTokenDetector,
            value: join("xoxe", ".xoxp-1-", "A".repeat(164)),
            scenario: "a Slack configuration access token",
        },
        {
            detector: slackTokenDetector,
            value: join("xoxe", "-1-", "A".repeat(146)),
            scenario: "a Slack configuration refresh token",
        },
        {
            detector: slackTokenDetector,
            value: join("xox", "s-", "1234-5678-9012-", "abcdef0123456789"),
            scenario: "a legacy Slack token",
        },
        {
            detector: slackTokenDetector,
            value: join("xox", "a-2-", "a".repeat(32)),
            scenario: "a legacy Slack workspace token",
        },
    ])(
        "finds $scenario, a gitleaks rule that was not ported",
        ({ detector, value }) => {
            expect(findValues(detector, `token: ${value}\n`)).toEqual([value]);
        },
    );

    it.each([
        {
            detector: googleApiKeyDetector,
            value: join(fakeSecrets.google, "a"),
            scenario: "a Google key that runs on into a longer token",
        },
        {
            detector: googleApiKeyDetector,
            value: join(fakeSecrets.google, "-x"),
            scenario: "a Google key followed by a hyphenated word",
        },
        {
            detector: stripeApiKeyDetector,
            value: join(fakeSecrets.stripe, "_backup"),
            scenario: "a Stripe key inside a longer identifier",
        },
        {
            detector: anthropicApiKeyDetector,
            value: join(fakeSecrets.anthropic, "A"),
            scenario: "an Anthropic key that runs on",
        },
        {
            detector: openAiApiKeyDetector,
            value: join(fakeSecrets.openAiProject, "b"),
            scenario: "an OpenAI key that runs on",
        },
    ])("still ignores $scenario", ({ detector, value }) => {
        expect(findValues(detector, ` ${value}, `)).toEqual([]);
    });

    it.each([
        {
            detector: openAiApiKeyDetector,
            value: join("sk-", "A".repeat(20), "T3BlbkFX", "B".repeat(20)),
            scenario: "an OpenAI key without the marker",
        },
        {
            detector: anthropicApiKeyDetector,
            value: join("sk-ant-", "api03-", "a".repeat(93), "AB"),
            scenario: "an Anthropic key without the AA end",
        },
        {
            detector: AwsAccessKeyIdDetector,
            value: join("AKIA", "IOSFODNN7", "EXAMPL"),
            scenario: "a short AWS key ID",
        },
        {
            detector: AwsAccessKeyIdDetector,
            value: join("AKIA", "IOSFODNN7", "EXAMPLE1"),
            scenario: "an AWS key ID with a digit outside base 32",
        },
        {
            detector: GitHubTokenDetector,
            value: join("ghx", "_", "a".repeat(36)),
            scenario: "an unknown GitHub prefix",
        },
        {
            detector: stripeApiKeyDetector,
            value: join("pk", "_test_", "a".repeat(24)),
            scenario: "a Stripe publishable key",
        },
        {
            detector: stripeApiKeyDetector,
            value: join("sk", "_test_", "a".repeat(9)),
            scenario: "a Stripe key that is too short",
        },
        {
            detector: googleApiKeyDetector,
            value: join("AI", "za", "a".repeat(34)),
            scenario: "a short Google key",
        },
        {
            detector: slackWebhookUrlDetector,
            value: join(
                "https://",
                "hooksXslack",
                ".com/services/",
                "X".repeat(44),
            ),
            scenario: "a look-alike webhook host",
        },
    ])("ignores $scenario", ({ detector, value }) => {
        expect(findValues(detector, ` ${value} `)).toEqual([]);
    });

    it("ignores a JWT-shaped value that fails isJWT", () => {
        // A base64url part can never leave 1 over a multiple of 4.
        const badSignature = [
            join("ey", "JhbGciOiJIUzI1NiJ9"),
            join("ey", "JzdWIiOiIxMjM0NTY3ODkwIn0"),
            "a".repeat(41),
        ].join(".");
        expect(findValues(JwtDetector, ` ${badSignature} `)).toEqual([]);
    });

    it.each([
        { after: "/path", scenario: "a path" },
        { after: "==", scenario: "base64 padding" },
        { after: "\\u0022", scenario: "an escaped quote" },
    ])("ends a JWT before $scenario", ({ after }) => {
        // gitleaks took these characters into the signature, and the
        // whole match then failed isJWT, so the token leaked.
        expect(findValues(JwtDetector, ` ${fakeSecrets.JWT}${after} `)).toEqual(
            [fakeSecrets.JWT],
        );
    });

    it("ignores a PEM header with no footer or a body under 64 characters", () => {
        const header = join("-----", "BEGIN PRIVATE KEY-----");
        const footer = join("-----", "END PRIVATE KEY-----");
        expect(
            findValues(privateKeyDetector, `${header}\n${"A".repeat(64)}`),
        ).toEqual([]);
        expect(
            findValues(
                privateKeyDetector,
                `${header}\n${"A".repeat(10)}\n${footer}`,
            ),
        ).toEqual([]);
    });

    it("ends a PEM block at the first footer and ignores letter case", () => {
        const header = join("-----", "begin ec private key-----");
        const footer = join("-----", "END EC PRIVATE KEY-----");
        const block = `${header}\n${"A".repeat(64)}\n${footer}`;
        expect(findValues(privateKeyDetector, `${block}\n${block}`)).toEqual([
            block,
            block,
        ]);
    });

    it("ignores a PEM block longer than 16 384 characters", () => {
        const header = join("-----", "BEGIN PRIVATE KEY-----");
        const footer = join("-----", "END PRIVATE KEY-----");
        const block = `${header}\n${"A".repeat(16_384)}\n${footer}`;
        expect(findValues(privateKeyDetector, block)).toEqual([]);
    });

    describe("AwsAccessKeyIdDetector", () => {
        it.each([
            {
                scenario: "a long-term key (AKIA)",
                value: join("AKIA", "Q3MZ7TBX", "WK2RNV5D"),
            },
            {
                scenario: "a temporary STS key (ASIA)",
                value: join("ASIA", "J7PQ2XRT", "M4VZ6KWB"),
            },
            {
                scenario: "an STS service bearer token (ABIA)",
                value: join("ABIA", "T5RW3NQX", "Z7MK2PVJ"),
            },
            {
                scenario: "a context-specific credential (ACCA)",
                value: join("ACCA", "X2KV7MRQ", "B5TZ3WNP"),
            },
        ])("finds $scenario", ({ value }) => {
            expect(findValues(AwsAccessKeyIdDetector, `key=${value};`)).toEqual(
                [value],
            );
        });

        it.each([
            {
                scenario: "AWS's documented example ID",
                value: join("AKIA", "IOSFODNN7", "EXAMPLE"),
            },
            {
                scenario: "an ID with EXAMPLE inside",
                value: join("ASIA", "EXAMPLE", "Q3MZ7TBXW"),
            },
            {
                scenario: "one repeated character",
                value: join("AKIA", "A".repeat(16)),
            },
            {
                scenario: "two alternating characters",
                value: join("AKIA", "AB".repeat(8)),
            },
            {
                scenario: "a repeated block of four",
                value: join("ASIA", "WXYZ".repeat(4)),
            },
            {
                scenario: "the undocumented A3T prefix",
                value: join("A3TX", "Q3MZ7TBX", "WK2RNV5D"),
            },
            {
                scenario: "an unknown prefix",
                value: join("AIDA", "Q3MZ7TBX", "WK2RNV5D"),
            },
            {
                scenario: "lowercase letters",
                value: join("AKIA", "q3mz7tbx", "wk2rnv5d"),
            },
            {
                scenario: "one character too many",
                value: join("AKIA", "Q3MZ7TBX", "WK2RNV5DQ"),
            },
        ])("ignores $scenario", ({ value }) => {
            expect(findValues(AwsAccessKeyIdDetector, `key=${value};`)).toEqual(
                [],
            );
        });
    });

    it("gives each rule its entity type in redact", () => {
        const text = Object.values(fakeSecrets).join("\n");
        const entityTypes = redact({
            text,
            detectors: ["secrets"],
        }).findings.map((finding) => finding.entityType);
        expect(entityTypes).toEqual([
            "OPENAI_API_KEY",
            "OPENAI_API_KEY",
            "ANTHROPIC_API_KEY",
            "ANTHROPIC_API_KEY",
            "AWS_ACCESS_KEY_ID",
            "GITHUB_TOKEN",
            "GITHUB_TOKEN",
            "STRIPE_API_KEY",
            "SLACK_TOKEN",
            "SLACK_TOKEN",
            "SLACK_TOKEN",
            "SLACK_WEBHOOK_URL",
            "GOOGLE_API_KEY",
            "JWT",
            "PRIVATE_KEY",
        ]);
    });
});
