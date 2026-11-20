export function formatMetric(value: number | null, unit: "%" | ""): string {
    if (value === null) return "n/a";
    return unit === "%" ? `${value.toFixed(1)} %` : String(value);
}
