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
- `AWSAccessKeyIDDetector`, `AWS_ACCESS_KEY_ID`: `aws-access-token`. An ID needs one of AWS's documented key prefixes (`AKIA` long-term, `ASIA` temporary, `ABIA` STS service bearer token, `ACCA` context-specific), then exactly 16 characters of `A`–`Z` and `2`–`7`. gitleaks' undocumented `A3T` prefix is not ported. As in gitleaks, the whole ID needs a Shannon entropy of at least 3 bits per character: over 200 000 random IDs only 0.02 % scored lower, while repeated or alternating lookalikes such as `AKIA` followed by sixteen `A`s score far below it. Any ID containing `EXAMPLE`, such as AWS's documented example ID, is skipped, a slightly wider allowlist than gitleaks' `EXAMPLE` at the end. Entropy cannot catch an ordered run such as `ABCDEFGHIJKLMNOP`, so such an ID is still redacted.
- `GitHubTokenDetector`, `GITHUB_TOKEN`: `github-pat`, `github-oauth`, `github-app-token`, `github-refresh-token`, and `github-fine-grained-pat`.
- `stripeAPIKeyDetector`, `STRIPE_API_KEY`: `stripe-access-token`, secret and restricted keys. Publishable `pk_` keys are not secret and are not matched.
- `slackTokenDetector`, `SLACK_TOKEN`: every gitleaks Slack token rule: `slack-bot-token`, `slack-legacy-bot-token`, `slack-user-token`, `slack-app-token`, `slack-config-access-token`, `slack-config-refresh-token`, `slack-legacy-token`, and `slack-legacy-workspace-token`. Open-ended parts are capped (the bot tail at 100 characters, the app tail at 128, the legacy token's numbers at 20 digits and its hex tail at 128), so a longer token is redacted up to the cap. The dot in `xoxe.` is literal, and the app and configuration prefixes are matched in lowercase only.
- `slackWebhookURLDetector`, `SLACK_WEBHOOK_URL`: `slack-webhook-url`. The dots in `hooks.slack.com` are literal here; gitleaks lets them match any character. A URL right after a word character, `/`, `.`, or `-` is not matched, so one embedded in another URL's path is missed.
- `googleAPIKeyDetector`, `GOOGLE_API_KEY`: `gcp-api-key`.
- `JWTDetector`, `JWT`: `jwt`, then `isJWT` from `@sgx4u/string`. The parts are base64url only: gitleaks also allows `/` and `\` and `=` padding, which `isJWT` rejects, so a token followed by `/path` or `==` was dropped whole. Here those characters end the token. A token over 16 390 characters is not matched, and a part whose length leaves 1 over a multiple of 4 fails `isJWT`. The signature is not verified.

gitleaks ends the OpenAI, Anthropic, Stripe, Google, and JWT rules only at a quote, backtick, whitespace, semicolon, escaped `\n` or `\r`, or the end of the text, so a key followed by `&` in a URL query, by `)`, `,`, `.`, `!`, `]`, `}`, or `<` was missed. Here any character other than a letter, digit, `_`, or `-` ends those secrets, so `?key=AIza…&cb=1` and `(sk_live_…)` are redacted, while a key that runs on into a longer token still is not. The OpenAI rule also drops gitleaks' `\b` after the project-key tail, which never held when a key ended with `-`. Secrets that start at a word boundary may also start right after an escaped `\n`, `\r`, or `\t`, as JSON and logs write a line break, so `"line\nsk-ant-…"` is caught. A secret right after `_` or another word character is still not matched. Every expression was checked for catastrophic backtracking: each one starts with a literal prefix or a word boundary and every repetition is bounded. gitleaks' `generic-api-key` rule is not ported, because it flags too many ordinary strings.

## Related

- [`redact`](../redact/redact.md) uses these through `detectors: ["secrets"]`.
