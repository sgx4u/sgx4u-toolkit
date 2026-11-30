---
"@sgx4u/date-time": patch
---

Summary: Julian Date conversion rounds to the nearest millisecond.

Fixed: `fromJulianDate` rounds to the nearest millisecond so `fromJulianDate(toJulianDate(date))` returns the same instant. Floating-point conversion could previously drift by 1 ms, for example `1961-04-14T03:24:52.508Z` came back as `...52.509Z`.
