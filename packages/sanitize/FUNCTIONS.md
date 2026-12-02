# Functions

Every export of `@sgx4u/sanitize`. A function that takes one value takes that value directly. A function that takes several takes one flat object. Optional fields show their default in the parameters column.

This package is private and has not been audited. It does not yet export `sanitizeHTML`.

| Name                                                                   | Parameters                                                                | Returns                       | Description                                                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [`createSanitizer`](./src/create-sanitizer/create-sanitizer.md)        | config?: SanitizerConfigType (optional, default `defaultSanitizerConfig`) | `SanitizerType`               | Returns a sanitizer that holds a validated, frozen policy.                                                 |
| [`defaultSanitizerConfig`](./src/create-sanitizer/create-sanitizer.md) | none                                                                      | `CompleteSanitizerConfigType` | The frozen default allowlist. Spread it and replace a field; `createSanitizer` still validates the result. |
