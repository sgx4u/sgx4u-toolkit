import type { WallTimeStatusType } from "../types/time-zone.type.js";
import { rangeError } from "../utils/error.util.js";
import {
    assertTimeZoneName,
    instantFromWallTime,
} from "../utils/time-zone.util.js";
import { readValidatedParts } from "../utils/validated-parts.util.js";
import type { GetWallTimeStatusArgumentsType } from "./get-wall-time-status.type.js";

/**
 * Reports whether a wall time exists once, never, or twice.
 *
 * @throws {@link RangeError} When the zone is unknown or the calendar day does not exist.
 * @example
 * getWallTimeStatus({
 *   parts: { year: 2024, month: 3, day: 10, hour: 2, minute: 30 },
 *   timeZone: "America/New_York",
 * }); // "skipped"
 */
export function getWallTimeStatus({
    parts,
    timeZone,
}: GetWallTimeStatusArgumentsType): WallTimeStatusType {
    const zone = assertTimeZoneName({
        functionName: "getWallTimeStatus",
        timeZone,
        argumentName: "timeZone",
    });
    const complete = readValidatedParts(parts);
    if (complete === undefined) {
        throw rangeError({
            functionName: "getWallTimeStatus",
            argumentName: "parts",
            requirement: "a real wall time",
            value: parts,
        });
    }

    try {
        instantFromWallTime({
            functionName: "getWallTimeStatus",
            parts: complete,
            timeZone: zone,
            disambiguation: "reject",
        });

        return "valid";
    } catch (error) {
        const { message } = error as RangeError;
        if (message.includes("repeated")) return "repeated";
        if (message.includes("skipped")) return "skipped";

        throw rangeError({
            functionName: "getWallTimeStatus",
            argumentName: "parts",
            requirement: "a real wall time",
            value: parts,
        });
    }
}
