/** One change of a zone's offset from UTC. */
export type TimeZoneTransitionType = {
    instant: Date;
    offsetMinutesBefore: number;
    offsetMinutesAfter: number;
};

/** Whether a wall-clock time exists once, twice, or not at all. */
export type WallTimeStatusType = "valid" | "skipped" | "repeated";
