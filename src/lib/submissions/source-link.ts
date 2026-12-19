export function sourceHref(source: string): string | null {
    try {
        const url = new URL(source.trim());
        return url.protocol === "https:" ? url.href : null;
    } catch {
        return null;
    }
}
