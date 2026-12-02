---
"@sgx4u/array": patch
---

Summary: Skip the shared prefix before building the sequence table.

Fixed: `diffArraySequence` and `getLongestCommonSubsequence` compare a shared leading run once instead of building table rows for it, so two equal arrays, or an array with items appended, take time and memory proportional to their length. The returned patch and subsequence are unchanged, including which items they hold.
