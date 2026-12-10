import { describe, expect, it, vi } from "vitest";
import { fetchAllPages } from "./fetch-all-pages";

describe("fetchAllPages", () => {
    it("parcourt les pages jusqu'au total", async () => {
        const pages = [
            { items: [1, 2], total: 3 },
            { items: [3], total: 3 },
        ];
        const fetchPage = vi.fn(async (page: number) => pages[page - 1]);
        expect(await fetchAllPages(fetchPage)).toEqual([1, 2, 3]);
        expect(fetchPage).toHaveBeenCalledTimes(2);
    });

    it("s'arrête sur une page vide même si le total n'est pas atteint", async () => {
        const fetchPage = vi.fn(async (page: number) =>
            page === 1 ? { items: [1], total: 5 } : { items: [], total: 5 },
        );
        expect(await fetchAllPages(fetchPage)).toEqual([1]);
    });
});
