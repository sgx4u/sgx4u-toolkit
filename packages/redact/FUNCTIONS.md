# Function reference

Every export of `@sgx4u/redact`. Guides for each function are linked from the [package README](./README.md).

Each function takes one flat object. A string input never makes a function throw; a programming mistake such as an unknown detector name, a wrong option type, or a malformed vault throws a `TypeError` or `RangeError` that names the argument and the received value.

## Redact and restore

| Function                                                     | Parameters                                                 | Returns            | Description                                                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------- |
| [`redact`](./src/redact/redact.md)                           | `{ text, detectors?, style?, vault?, formatPlaceholder? }` | `RedactResultType` | Replaces personal data and secrets in text with reversible placeholders or masks.           |
| [`restore`](./src/restore/restore.md)                        | `{ text, vault }`                                          | `string`           | Replaces every placeholder the vault knows with its original value.                         |
| [`createRedactor`](./src/create-redactor/create-redactor.md) | `{ detectors?, style?, formatPlaceholder? }`               | `RedactorType`     | Returns `redact` and `restore` with default detectors, style, and placeholder format bound. |

## Streams

Import these from `@sgx4u/redact/stream`. They are not part of the root entry.

| Function                                                                                  | Parameters                                                                          | Returns                           | Description                                                                                                         |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`createRedactionStream`](./src/create-redaction-stream/create-redaction-stream.md)       | `{ detectors?, style?, vault?, formatPlaceholder?, holdBack?, maximumHeldLength? }` | `RedactionStreamType`             | Returns a `TransformStream` that redacts text as it flows, catching values split across chunks.                     |
| [`createRestorationStream`](./src/create-restoration-stream/create-restoration-stream.md) | `{ vault }`                                                                         | `TransformStream<string, string>` | Returns a `TransformStream` that restores placeholders in model output, including placeholders split across chunks. |

## Detectors

Each detector is a `RedactionDetectorType` constant. Pass it in `detectors` to use only that detector; a name such as `"phone"` pulls in every detector it stands for.

| Detector                                                                   | Entity type     | Description                                                                                                            |
| -------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [`emailDetector`](./src/email-detector/email-detector.md)                  | `EMAIL_ADDRESS` | Finds email addresses and confirms each with `isEmail` from `@sgx4u/string`.                                           |
| [`creditCardDetector`](./src/credit-card-detector/credit-card-detector.md) | `CREDIT_CARD`   | Finds payment card numbers and confirms each with `isCreditCard` from `@sgx4u/string` (Luhn check and issuer lengths). |
| [`IpAddressDetector`](./src/ip-address-detector/ip-address-detector.md)    | `IP_ADDRESS`    | Finds IPv4 and IPv6 addresses and confirms each with `isIPv4` or `isIPv6` from `@sgx4u/string`.                        |
| [`aadhaarDetector`](./src/aadhaar-detector/aadhaar-detector.md)            | `IN_AADHAAR`    | Finds Aadhaar numbers and confirms each with `isAadhaar` from `@sgx4u/india` (Verhoeff check digit).                   |
| [`PanDetector`](./src/pan-detector/pan-detector.md)                        | `IN_PAN`        | Finds uppercase PANs and confirms each with `isPAN` from `@sgx4u/india` (known holder type).                           |
| [`UpiIdDetector`](./src/upi-id-detector/upi-id-detector.md)                | `IN_UPI_ID`     | Finds UPI IDs such as `name@okaxis` and confirms each with `isUPIID` from `@sgx4u/india`.                              |

### Phone numbers (`"phone"`)

Every phone detector has the entity type `PHONE_NUMBER`.

| Detector                                                                            | Entity type    | Description                                                                                                                    |
| ----------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [`E164PhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md) | `PHONE_NUMBER` | Finds compact international numbers such as `+442079460958` and confirms each with `isE164` from `@sgx4u/string`.              |
| [`InPhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds Indian mobile numbers and confirms each with `isIndianMobileNumber` from `@sgx4u/india`.                                 |
| [`NanpPhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md) | `PHONE_NUMBER` | Finds formatted North American numbers (US, Canada, and the rest of the NANP), such as `(202) 555-0143` and `+1 202-555-0143`. |
| [`GbPhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds UK numbers in national or `+44` form, such as `020 7946 0958` and `+44 7700 900123`.                                     |
| [`DePhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds German numbers in national or `+49` form, such as `030 23125000` and `+49 152 28817386`.                                 |
| [`FrPhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds French numbers written in pairs, such as `01 99 00 12 34` and `+33 6 39 98 12 34`.                                       |
| [`AuPhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds Australian numbers in national or `+61` form, such as `(02) 5550 1234` and `0491 570 156`.                               |
| [`SgPhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds Singapore numbers with `+65`, or written 4-4, such as `+65 6123 4567` and `9123 4567`.                                   |
| [`AePhoneNumberDetector`](./src/phone-number-detectors/phone-number-detectors.md)   | `PHONE_NUMBER` | Finds United Arab Emirates numbers in national or `+971` form, such as `050 123 4567` and `+971 4 123 4567`.                   |

### Secrets (`"secrets"`)

| Detector                                                                | Entity type         | Description                                                                                                                                                                                                     |
| ----------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`privateKeyDetector`](./src/secret-detectors/secret-detectors.md)      | `PRIVATE_KEY`       | Finds PEM private key blocks (`BEGIN ... PRIVATE KEY`), using the gitleaks `private-key` rule.                                                                                                                  |
| [`openAiApiKeyDetector`](./src/secret-detectors/secret-detectors.md)    | `OPENAI_API_KEY`    | Finds OpenAI API keys, using the gitleaks `openai-api-key` rule.                                                                                                                                                |
| [`anthropicApiKeyDetector`](./src/secret-detectors/secret-detectors.md) | `ANTHROPIC_API_KEY` | Finds Anthropic API and admin keys, using the gitleaks `anthropic-api-key` and `anthropic-admin-api-key` rules.                                                                                                 |
| [`AwsAccessKeyIdDetector`](./src/secret-detectors/secret-detectors.md)  | `AWS_ACCESS_KEY_ID` | Finds AWS access key IDs, using the gitleaks `aws-access-token` rule.                                                                                                                                           |
| [`GitHubTokenDetector`](./src/secret-detectors/secret-detectors.md)     | `GITHUB_TOKEN`      | Finds GitHub tokens: personal access, OAuth, app user, server, and refresh tokens (`ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_`), and fine-grained `github_pat_` tokens.                                              |
| [`stripeApiKeyDetector`](./src/secret-detectors/secret-detectors.md)    | `STRIPE_API_KEY`    | Finds Stripe secret and restricted keys, using the gitleaks `stripe-access-token` rule.                                                                                                                         |
| [`slackTokenDetector`](./src/secret-detectors/secret-detectors.md)      | `SLACK_TOKEN`       | Finds Slack bot (`xoxb-`), user (`xoxp-`, `xoxe-`), app-level (`xapp-`), configuration (`xoxe.xoxb-`, `xoxe-1-`), and legacy (`xoxa-`, `xoxr-`, `xoxo-`, `xoxs-`) tokens, using the gitleaks Slack token rules. |
| [`slackWebhookUrlDetector`](./src/secret-detectors/secret-detectors.md) | `SLACK_WEBHOOK_URL` | Finds Slack incoming webhook, workflow, and trigger URLs, using the gitleaks `slack-webhook-url` rule.                                                                                                          |
| [`googleApiKeyDetector`](./src/secret-detectors/secret-detectors.md)    | `GOOGLE_API_KEY`    | Finds Google API keys (`AIza...`), using the gitleaks `gcp-api-key` rule.                                                                                                                                       |
| [`JwtDetector`](./src/secret-detectors/secret-detectors.md)             | `JWT`               | Finds JSON Web Tokens with the gitleaks `jwt` rule and confirms each with `isJWT` from `@sgx4u/string`.                                                                                                         |

## Types

Types for the stream functions come from `@sgx4u/redact/stream`; the rest from `@sgx4u/redact`.

| Type                                   | Shape                                                                                             | Description                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `RedactArgumentsType`                  | `{ text, detectors?, style?, vault?, formatPlaceholder? }`                                        | Arguments of `redact`.                                                            |
| `RedactResultType`                     | `{ text, vault, findings }`                                                                       | Result of `redact`.                                                               |
| `RestoreArgumentsType`                 | `{ text, vault }`                                                                                 | Arguments of `restore`.                                                           |
| `CreateRedactorArgumentsType`          | `{ detectors?, style?, formatPlaceholder? }`                                                      | Defaults stored by `createRedactor`.                                              |
| `RedactorType`                         | `{ redact, restore }`                                                                             | `redact` and `restore` with a redactor's defaults applied.                        |
| `RedactionDetectorType`                | `{ entityType, find, mask?, maximumLength? }`                                                     | Finds one kind of value in text.                                                  |
| `RedactionMatchType`                   | `{ start, end }`                                                                                  | One match a detector found, as UTF-16 offsets into the scanned text.              |
| `RedactionDetectorNameType`            | `"secrets" \| "email" \| "creditCard" \| "aadhaar" \| "pan" \| "upiId" \| "phone" \| "ipAddress"` | Name of a built-in detector group.                                                |
| `RedactionVaultType`                   | `{ originalValuesByPlaceholder, lastIndexByEntityType }`                                          | Placeholders and the original values they replace.                                |
| `RedactionFindingType`                 | `{ entityType, start, end, placeholder }`                                                         | One redacted value, located in the original text.                                 |
| `RedactionStyleType`                   | `"placeholder" \| "mask"`                                                                         | How a found value is replaced.                                                    |
| `FormatPlaceholderType`                | `(entityType, index) => string`                                                                   | Builds the placeholder for the `index`-th value of `entityType`, counting from 1. |
| `CreateRedactionStreamArgumentsType`   | `{ detectors?, style?, vault?, formatPlaceholder?, holdBack?, maximumHeldLength? }`               | Arguments of `createRedactionStream`.                                             |
| `RedactionStreamType`                  | `{ stream, vault }`                                                                               | What `createRedactionStream` returns.                                             |
| `CreateRestorationStreamArgumentsType` | `{ vault }`                                                                                       | Arguments of `createRestorationStream`.                                           |
