import type { RandomGaussianArgumentsType } from "./random-gaussian.type.js";
import { readUnitSample } from "../utils/random-source.util.js";

/**
 * Returns a normal sample using the Box-Muller transform. Not cryptographically secure. A non-positive finite `standardDeviation` returns `undefined`.
 *
 * @example
 * randomGaussian({ mean: 0, standardDeviation: 1, random: () => 0.5 });
 */
export function randomGaussian(
    randomGaussianArguments: RandomGaussianArgumentsType,
): number | undefined {
    const mean = randomGaussianArguments.mean ?? 0;
    const standardDeviation = randomGaussianArguments.standardDeviation ?? 1;
    const random = randomGaussianArguments.random ?? Math.random;
    if (
        !Number.isFinite(mean) ||
        !Number.isFinite(standardDeviation) ||
        standardDeviation <= 0
    ) {
        return undefined;
    }

    const first = Math.max(
        readUnitSample({ random, functionName: "randomGaussian" }),
        Number.MIN_VALUE,
    );
    const second = readUnitSample({ random, functionName: "randomGaussian" });
    const magnitude = Math.sqrt(-2 * Math.log(first)) * standardDeviation;
    return mean + magnitude * Math.cos(Math.PI * 2 * second);
}
