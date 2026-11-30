---
"@sgx4u/retry": patch
---

Summary: Stop retrying a spend-cap error when the body is a string.

Fixed: `createLLMRetry` treats a spend-cap or billing-cap error as non-retryable when `readBody` returns a string that mentions the cap, not only when it returns an object. A generic rate-limit string is still retried.
