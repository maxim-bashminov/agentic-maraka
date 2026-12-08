/**
 * Normalise a percentage into a fraction between 0 and 1.
 *   parsePercent(15)      -> 0.15
 *   parsePercent(0.15)    -> 0.15
 *   parsePercent("15%")   -> 0.15
 */
export function parsePercent(value: string | number): number {
    if (typeof value === "number") {
        return value > 1 ? value / 100 : value;
    }
    const n = Number.parseFloat(value.trim().replace("%", ""));
    if (Number.isNaN(n)) {
        throw new Error(`Invalid percentage: ${value}`);
    }
    return n;
}
