import { useEffect } from "react";
import { pageCount } from "@/lib/admin/pagination";

type PageInfo = { items: readonly unknown[]; page: number; total: number; pageSize: number };

export function usePageClamp(page: PageInfo | undefined, setPageNumber: (page: number) => void) {
    useEffect(() => {
        if (page && page.items.length === 0 && page.page > 1) setPageNumber(pageCount(page));
    }, [page, setPageNumber]);
}
