import { describe, expect, it } from "vitest";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import { submissionAcceptance, submissionFormValues } from "./submission-form";

const SUBMISSION: AdminSubmission = {
    id: "1",
    authorId: "a",
    name: "Chèvre",
    category: "animaux",
    source: null,
    status: "PENDING",
    reviewerId: null,
    reviewedAt: null,
    reviewComment: null,
    soundId: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    audioUrl: "/admin/submissions/1/audio",
};

describe("submissionAcceptance", () => {
    it("n'envoie rien quand rien n'a changé", () => {
        expect(submissionAcceptance(SUBMISSION, submissionFormValues(SUBMISSION))).toEqual({});
    });

    it("envoie les champs modifiés, alias dédoublonnés", () => {
        expect(
            submissionAcceptance(SUBMISSION, {
                name: " Bouc ",
                aliases: "bêê, bêê, mouton",
                category: "",
            }),
        ).toEqual({ name: "Bouc", aliases: ["bêê", "mouton"], category: null });
    });
});
