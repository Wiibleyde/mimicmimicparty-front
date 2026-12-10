type PageResult<T> = { items: T[]; total: number };

export async function fetchAllPages<T>(
    fetchPage: (page: number) => Promise<PageResult<T>>,
): Promise<T[]> {
    const all: T[] = [];
    for (let page = 1; ; page++) {
        const { items, total } = await fetchPage(page);
        all.push(...items);
        if (items.length === 0 || all.length >= total) return all;
    }
}
