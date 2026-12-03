/** Extra attempts after the first. Four calls in total. */
export const defaultRetryCount = 3;

/** Milliseconds before the second attempt when jitter is not applied. */
export const defaultMinimumDelayMilliseconds = 500;

/**
 * Upper bound for a computed delay, including a server-given delay.
 *
 * A provider reset longer than this is shortened to this value. Raise it
 * when a `Retry-After` or reset header can be longer than 30 seconds.
 */
export const defaultMaximumDelayMilliseconds = 30_000;

/** Multiplier applied to the delay before each attempt after the second. */
export const defaultBackoffFactor = 2;

/**
 * Longest delay a timer accepts, in milliseconds (about 24.8 days).
 *
 * `setTimeout` treats a longer delay as 1 millisecond, so a `timeout`,
 * `maximumDelay`, or `interval` above this would fire at once.
 */
export const maximumTimerDelayMilliseconds = 2_147_483_647;

/** GitHub's floor when a 403 or 429 carries GitHub rate-limit headers and no reset. */
export const githubUnspecifiedLimitDelayMilliseconds = 60_000;

export const millisecondsPerSecond = 1_000;

export const millisecondsPerMinute = 60_000;

export const millisecondsPerHour = 3_600_000;
