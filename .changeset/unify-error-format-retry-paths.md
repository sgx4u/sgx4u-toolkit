---
"@sgx4u/retry": patch
---

Summary: Thrown errors name option fields with a full `options.` path.

Changed: `retry` now throws `retry: expected "options.minimumDelay" to be less than or equal to \`options.maximumDelay\` (500), but received 600.`Other option fields use the same path shape. Positional parameters such as`isRetryableStatus`'s `preset`and`createLimiter.schedule`'s `task` stay unprefixed.
