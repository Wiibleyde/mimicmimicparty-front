import { afterEach, describe, expect, it, vi } from "vitest";
import { listAllOpenReports } from "./admin-reports";

describe("listAllOpenReports", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("loads every page of open reports", async () => {
        const page = (items: number[]) =>
            new Response(JSON.stringify({ items, total: 3, page: 1, pageSize: 2 }));
        const fetchMock = vi
            .fn<typeof fetch>()
            .mockResolvedValueOnce(page([1, 2]))
            .mockResolvedValueOnce(page([3]));
        vi.stubGlobal("fetch", fetchMock);

        expect(await listAllOpenReports()).toEqual([1, 2, 3]);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
