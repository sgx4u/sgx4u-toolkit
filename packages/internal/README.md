# @sgx4u/internal

Private workspace helpers for this monorepo. This package is never published.

Published libraries import it only as a `devDependency`. tsdown inlines the
helper into `dist`, so a published install has no runtime dependency on
`@sgx4u/internal`.

The `@sgx4u/source` export condition on this package, and on the libraries
that import it, is resolved only in this workspace through TypeScript
`customConditions`. A published install uses `dist`, which already contains
the inlined helper.

## Functions

- `formatExpectedError(functionName, parameterPath, expected, value)` builds
  the message for a thrown `TypeError` or `RangeError`, such as
  `take: expected "count" to be a non-negative integer, but received -1.`
- `describeReceived(value)` is the label for the received value in that
  message. Strings are quoted. Other values get a type name, such as
  `an array of length 3`, `a Date`, `Invalid Date`, or `a Map`. Building the
  label never throws.
