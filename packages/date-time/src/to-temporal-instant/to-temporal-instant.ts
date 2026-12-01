import type { DateInputType } from "../types/date-input.type.js";
import type { TemporalInstantType } from "../types/temporal.type.js";
import { readDateInput } from "../utils/date-input.util.js";

/**
 * Returns a Temporal instant for a date.
 *
 * The call uses `globalThis.Temporal.Instant.fromEpochMilliseconds`. When
 * that global is missing it throws. The return type is a local interface
 * so the package compiles without Temporal's types.
 *
 * @returns The Temporal instant, or `undefined` when `date` is not a real date.
 * @throws {@link TypeError} When `Temporal` is not on the global object.
 * @example
 * toTemporalInstant(0)?.epochMilliseconds; // 0, when Temporal is present
 */
export function toTemporalInstant(
    date: DateInputType,
): TemporalInstantType | undefined {
    const temporal = (
        globalThis as {
            Temporal?: {
                Instant?: {
                    fromEpochMilliseconds: (
                        milliseconds: number,
                    ) => TemporalInstantType;
                };
            };
        }
    ).Temporal;
    if (temporal?.Instant?.fromEpochMilliseconds === undefined) {
        throw new TypeError(
            'toTemporalInstant: expected "Temporal" to be available on the global object, but received undefined.',
        );
    }

    const resolved = readDateInput({
        functionName: "toTemporalInstant",
        value: date,
    });
    if (resolved === undefined) return undefined;

    return temporal.Instant.fromEpochMilliseconds(resolved.getTime());
}
