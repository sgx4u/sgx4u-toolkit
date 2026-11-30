# Secret detectors

One detector per secret rule, each with its own entity type. `detectors: ["secrets"]` uses all of them. The rules are ported from gitleaks (MIT), see `THIRD-PARTY-NOTICES.md`.

## Import

```ts
import {
    anthropicAPIKeyDetector,
    AWSAccessKeyIDDetector,
    GitHubTokenDetector,
    googleAPIKeyDetector,
    JWTDetector,
    openAIAPIKeyDetector,
    privateKeyDetector,
    slackTokenDetector,
    slackWebhookURLDetector,
    stripeAPIKeyDetector,
} from "@sgx4u/redact";
```

## Signature

```ts
const openAIAPIKeyDetector: RedactionDetectorType;
// The same type for every rule.
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({ text: `OPENAI_API_KEY=${apiKey}`, detectors: [openAIAPIKeyDetector] })
    .text;
// "OPENAI_API_KEY=<OPENAI_API_KEY_1>"
```

## Edge cases

Each detector, its entity type, and the gitleaks rule it ports (gitleaks `config/gitleaks.toml` at commit `09242ce`):

- `privateKeyDetector`, `PRIVATE_KEY`: `private-key`, a PEM block from `BEGIN … PRIVATE KEY` to the first `KEY-----` at least 64 characters later. Letter case is ignored, and a block is at most 16 384 characters.
- `openAIAPIKeyDetector`, `OPENAI_API_KEY`: `openai-api-key`, project, service-account, admin, and legacy keys with the `T3BlbkFJ` marker.
- `anthropicAPIKeyDetector`, `ANTHROPIC_API_KEY`: `anthropic-api-key` and `anthropic-admin-api-key`.
- `AWSAccessKeyIDDetector`, `AWS_ACCESS_KEY_ID`: `aws-access-token`. gitleaks also requires a minimum entropy and allows AWS's documented example ID; this detector does neither, so both are redacted.
- `GitHubTokenDetector`, `GITHUB_TOKEN`: `github-pat`, `github-oauth`, `github-app-token`, and `github-fine-grained-pat`.
- `stripeAPIKeyDetector`, `STRIPE_API_KEY`: `stripe-access-token`, secret and restricted keys. Publishable `pk_` keys are not secret and are not matched.
- `slackTokenDetector`, `SLACK_TOKEN`: `slack-bot-token`, `slack-user-token`, and `slack-app-token`. The open-ended tails of the bot and app rules are capped at 100 and 128 characters.
- `slackWebhookURLDetector`, `SLACK_WEBHOOK_URL`: `slack-webhook-url`. The dots in `hooks.slack.com` are literal here; gitleaks lets them match any character.
- `googleAPIKeyDetector`, `GOOGLE_API_KEY`: `gcp-api-key`.
- `JWTDetector`, `JWT`: `jwt`, then `isJWT` from `@sgx4u/string`. A token over 16 392 characters is not matched, and one with `/`, `\`, or `=` fails `isJWT`. The signature is not verified.

Rules that end with gitleaks' terminator need a quote, backtick, whitespace, semicolon, escaped `\n` or `\r`, or the end of the text after the secret. Every expression was checked for catastrophic backtracking: each one starts with a literal prefix or a word boundary and every repetition is bounded. gitleaks' `generic-api-key` rule is not ported, because it flags too many ordinary strings.

## Related

- [`redact`](../redact/redact.md) uses these through `detectors: ["secrets"]`.
