import { describe, expect, it } from "vitest";
import { pageCount } from "./pagination";

describe("pageCount", () => {
    it("arrondit au supérieur et vaut au moins 1", () => {
        expect(pageCount({ total: 41, pageSize: 20 })).toBe(3);
        expect(pageCount({ total: 0, pageSize: 20 })).toBe(1);
    });
});
