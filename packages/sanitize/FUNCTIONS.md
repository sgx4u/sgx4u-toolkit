# Functions

Every export of `@sgx4u/sanitize`. A function that takes one value takes that value directly. A function that takes several takes one flat object. Optional fields show their default in the parameters column.

This package is private and has not been audited.

| Name                                                                   | Parameters                                                                | Returns                       | Description                                                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [`sanitizeHTML`](./src/sanitize-html/sanitize-html.md)                 | html: string                                                              | `string`                      | Returns HTML with everything outside the default allowlist removed.                                        |
| [`createSanitizer`](./src/create-sanitizer/create-sanitizer.md)        | config?: SanitizerConfigType (optional, default `defaultSanitizerConfig`) | `SanitizerType`               | Returns a sanitizer that holds a validated, frozen policy and a `sanitizeHTML` method that applies it.     |
| [`defaultSanitizerConfig`](./src/create-sanitizer/create-sanitizer.md) | none                                                                      | `CompleteSanitizerConfigType` | The frozen default allowlist. Spread it and replace a field; `createSanitizer` still validates the result. |
