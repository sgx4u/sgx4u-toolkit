import { describe, expect, it } from "vitest";
import {
    anthropicAPIKeyDetector,
    AWSAccessKeyIDDetector,
    GitHubTokenDetector,
    googleAPIKeyDetector,
    JWTDetector,
    openAIAPIKeyDetector,
    privateKeyDetector,
    redact,
    slackTokenDetector,
    slackWebhookURLDetector,
    stripeAPIKeyDetector,
} from "../index.js";
import type { RedactionDetectorType } from "../index.js";

// Every fake secret is assembled at run time, so the repository never
// holds a string that a secret scanner would flag.
const join = (...parts: string[]): string => parts.join("");
const openAIMarker = join("T3Blbk", "FJ");
const fakeSecrets = {
    openAIProject: join(
        "sk-",
        "proj-",
        "a".repeat(74),
        openAIMarker,
        "b".repeat(74),
    ),
    openAILegacy: join("sk-", "A".repeat(20), openAIMarker, "B".repeat(20)),
    anthropic: join("sk-ant-", "api03-", "a".repeat(93), "AA"),
    anthropicAdmin: join("sk-ant-", "admin01-", "a".repeat(93), "AA"),
    // AWS's documented example key ID, assembled.
    AWS: join("AKIA", "IOSFODNN7", "EXAMPLE"),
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
            detector: openAIAPIKeyDetector,
            value: fakeSecrets.openAIProject,
            scenario: "an OpenAI project key",
        },
        {
            detector: openAIAPIKeyDetector,
            value: fakeSecrets.openAILegacy,
            scenario: "a legacy OpenAI key",
        },
        {
            detector: anthropicAPIKeyDetector,
            value: fakeSecrets.anthropic,
            scenario: "an Anthropic API key",
        },
        {
            detector: anthropicAPIKeyDetector,
            value: fakeSecrets.anthropicAdmin,
            scenario: "an Anthropic admin key",
        },
        {
            detector: AWSAccessKeyIDDetector,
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
            detector: stripeAPIKeyDetector,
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
            detector: slackWebhookURLDetector,
            value: fakeSecrets.slackWebhook,
            scenario: "a Slack webhook URL",
        },
        {
            detector: googleAPIKeyDetector,
            value: fakeSecrets.google,
            scenario: "a Google API key",
        },
        { detector: JWTDetector, value: fakeSecrets.JWT, scenario: "a JWT" },
        {
            detector: privateKeyDetector,
            value: fakeSecrets.privateKey,
            scenario: "a PEM private key block",
        },
    ])("finds $scenario", ({ detector, value }) => {
        expect(findValues(detector, `secret: "${value}"\n`)).toEqual([value]);
    });

    it.each([
        {
            detector: openAIAPIKeyDetector,
            value: join("sk-", "A".repeat(20), "T3BlbkFX", "B".repeat(20)),
            scenario: "an OpenAI key without the marker",
        },
        {
            detector: anthropicAPIKeyDetector,
            value: join("sk-ant-", "api03-", "a".repeat(93), "AB"),
            scenario: "an Anthropic key without the AA end",
        },
        {
            detector: AWSAccessKeyIDDetector,
            value: join("AKIA", "IOSFODNN7", "EXAMPL"),
            scenario: "a short AWS key ID",
        },
        {
            detector: AWSAccessKeyIDDetector,
            value: join("AKIA", "IOSFODNN7", "EXAMPLE1"),
            scenario: "an AWS key ID with a digit outside base 32",
        },
        {
            detector: GitHubTokenDetector,
            value: join("ghx", "_", "a".repeat(36)),
            scenario: "an unknown GitHub prefix",
        },
        {
            detector: stripeAPIKeyDetector,
            value: join("pk", "_test_", "a".repeat(24)),
            scenario: "a Stripe publishable key",
        },
        {
            detector: stripeAPIKeyDetector,
            value: join("sk", "_test_", "a".repeat(9)),
            scenario: "a Stripe key that is too short",
        },
        {
            detector: googleAPIKeyDetector,
            value: join("AI", "za", "a".repeat(34)),
            scenario: "a short Google key",
        },
        {
            detector: slackWebhookURLDetector,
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
        const withSlash = [
            join("ey", "JhbGciOiJIUzI1NiJ9"),
            join("ey", "JzdWIiOiIxMjM0NTY3ODkwIn0"),
            `${"a".repeat(20)}/${"a".repeat(20)}`,
        ].join(".");
        expect(findValues(JWTDetector, ` ${withSlash} `)).toEqual([]);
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
