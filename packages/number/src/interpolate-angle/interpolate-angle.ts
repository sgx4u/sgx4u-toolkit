import { formatExpectedError } from "@sgx4u/internal";
import type { InterpolateAngleArgumentsType } from "./interpolate-angle.type.js";
/**
 * Interpolates the shortest path around a circle. `unit` is `radians` by default, or `degrees`.
 *
 * @throws {@link RangeError} When `unit` is unknown.
 *
 * @example
 * interpolateAngle({ start: 350, end: 10, amount: 0.5, unit: "degrees" });
 */
export function interpolateAngle(
    interpolateAngleArguments: InterpolateAngleArgumentsType,
): number | undefined {
    const { start, end, amount, unit = "radians" } = interpolateAngleArguments;
    if (unit !== "radians" && unit !== "degrees") {
        throw new RangeError(
            formatExpectedError(
                "interpolateAngle",
                "unit",
                '"radians" or "degrees"',
                unit,
            ),
        );
    }

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isFinite(amount)
    ) {
        return undefined;
    }

    const turn = unit === "degrees" ? 360 : Math.PI * 2;
    let difference = (end - start) % turn;
    if (difference > turn / 2) {
        difference -= turn;
    }

    if (difference < -turn / 2) {
        difference += turn;
    }

    return start + difference * amount;
}
