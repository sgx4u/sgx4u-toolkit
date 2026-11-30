/**
 * A half-open range of instants, `[start, end)`.
 *
 * `start` equal to `end` is an empty interval and is valid. `end` before
 * `start` is not.
 */
export type IntervalType = {
    /** The first instant. The interval includes it. */
    start: Date;
    /** The instant where the interval ends. The interval excludes it. */
    end: Date;
};
