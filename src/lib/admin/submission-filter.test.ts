import { describe, expect, it } from "vitest";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import { sortSubmissions, submissionQuery } from "./submission-filter";

const at = (id: string, createdAt: string) => ({ id, createdAt }) as AdminSubmission;

describe("submissionQuery", () => {
    it("omet le statut pour toutes les propositions", () => {
        expect(submissionQuery("all", 2)).toEqual({ page: 2, status: undefined });
        expect(submissionQuery("REJECTED", 1)).toEqual({ page: 1, status: "REJECTED" });
    });
});

describe("sortSubmissions", () => {
    const list = [at("b", "2026-12-02T00:00:00Z"), at("a", "2026-12-01T00:00:00Z")];

    it("trie par date sans modifier la liste d'origine", () => {
        expect(sortSubmissions(list, "oldest").map((s) => s.id)).toEqual(["a", "b"]);
        expect(sortSubmissions(list, "newest").map((s) => s.id)).toEqual(["b", "a"]);
        expect(list.map((s) => s.id)).toEqual(["b", "a"]);
    });
});
