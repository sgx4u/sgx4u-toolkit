---
"@sgx4u/redact": minor
---

Summary: First release of @sgx4u/redact, which finds personal data and secrets in text and swaps them for reversible placeholders or masks.

Added: `redact` replaces emails, phone numbers, card numbers, IP addresses, Aadhaar numbers, PANs, UPI IDs, and secrets with `<ENTITY_TYPE_N>` placeholders, or with masks for `style: "mask"`, and returns the text, a JSON-serializable vault, and findings without original values. The same value keeps one placeholder, and a new placeholder never matches text already in the input.

Added: `restore` puts every placeholder the vault knows back to its original value in one pass. `createRedactor` binds default detectors, style, and placeholder format.

Added: `emailDetector`, `creditCardDetector`, `IpAddressDetector`, `aadhaarDetector`, `PanDetector` (uppercase PANs only), and `UpiIdDetector` find values in running text and confirm each with the `@sgx4u/string` or `@sgx4u/india` validator.

Added: `E164PhoneNumberDetector`, `InPhoneNumberDetector`, `NanpPhoneNumberDetector`, `GbPhoneNumberDetector`, `DePhoneNumberDetector`, `FrPhoneNumberDetector`, `AuPhoneNumberDetector`, `SgPhoneNumberDetector`, and `AePhoneNumberDetector` find phone numbers by numbering plan, all as `PHONE_NUMBER`.

Added: `privateKeyDetector`, `openAiApiKeyDetector`, `anthropicApiKeyDetector`, `AwsAccessKeyIdDetector`, `GitHubTokenDetector`, `stripeApiKeyDetector`, `slackTokenDetector`, `slackWebhookUrlDetector`, `googleApiKeyDetector`, and `JwtDetector` find secrets with rules ported from gitleaks. AWS key IDs need a documented prefix and gitleaks' entropy threshold, and IDs containing `EXAMPLE` are skipped.

Fixed: `openAiApiKeyDetector`, `anthropicApiKeyDetector`, `stripeApiKeyDetector`, `googleApiKeyDetector`, and `JwtDetector` find a secret followed by any character that cannot continue it. gitleaks' terminator accepted only a quote, backtick, whitespace, semicolon, or escaped newline, so `?key=AIza…&cb=1`, `(sk_live_…)`, `<td>…</td>`, and a key at the end of a sentence were missed, as was every OpenAI project key ending in `-`.

Fixed: `JwtDetector` reads each part as base64url, so a token followed by `/path`, `==`, or an escaped newline is redacted. gitleaks took those characters into the signature, and the whole match then failed `isJWT`.

Fixed: `openAiApiKeyDetector`, `anthropicApiKeyDetector`, `AwsAccessKeyIdDetector`, `stripeApiKeyDetector`, `googleApiKeyDetector`, `JwtDetector`, and `slackWebhookUrlDetector` find a secret right after an escaped `\n`, `\r`, or `\t`, as in a JSON string's second line.

Fixed: `GitHubTokenDetector` finds `ghr_` refresh tokens, and `slackTokenDetector` finds legacy bot, configuration, legacy, and legacy workspace tokens, completing the gitleaks GitHub and Slack rules.

Added: `createRedactionStream` and `createRestorationStream` on `@sgx4u/redact/stream` redact and restore text in a `TransformStream`, including values split across chunks. The redaction stream's memory is bounded: held text is capped by `maximumHeldLength` (32 768 by default), and the collision check keeps only text that could be a placeholder.

Changed: `redact` now throws `redact: expected "detectors" to be an array, but received an object.` Other thrown errors in the package use the same shape, including paths such as `detectors[0]`, `holdBack`, and `formatPlaceholder`.

Fixed: `redact`, `restore`, `createRedactor`, `createRedactionStream`, and `createRestorationStream` throw `TypeError` when the arguments object is an array, instead of reading array index properties as options.

Changed: `PanDetector`, `UpiIdDetector`, `IpAddressDetector`, `JwtDetector`, `AwsAccessKeyIdDetector`, `openAiApiKeyDetector`, and the other built-in detector exports, plus the detector names `"pan"` and `"upiId"`, now write abbreviations as ordinary words. Entity types such as `IN_PAN` and `JWT` are unchanged.

Changed: `PanDetector` and `UpiIdDetector` confirm values with `isPan`, `maskPan`, and `isUpiId` from `@sgx4u/india`.
