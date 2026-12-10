import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Call, mockSubmissionsApi, renderSubmissionsPage } from "@/test/admin-submissions-api";

const BLOB_URL = "blob:http://localhost/audio-1";

describe("AdminSubmissionAudio", () => {
    beforeEach(() => {
        URL.createObjectURL = vi.fn(() => BLOB_URL);
        URL.revokeObjectURL = vi.fn();
    });
    afterEach(() => vi.restoreAllMocks());

    it("télécharge l'audio avec le cookie de session et le lit via une URL blob", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls);
        const { container } = renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await waitFor(() => expect(container.querySelector("audio")).not.toBeNull());
        expect(container.querySelector("audio")?.getAttribute("src")).toBe(BLOB_URL);
        const request = calls.find((call) => call.url.endsWith("/admin/submissions/1/audio"));
        expect(request?.init?.credentials).toBe("include");
    });

    it("révoque l'URL blob quand le panneau se ferme", async () => {
        mockSubmissionsApi();
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalled());
        await userEvent.click(screen.getByRole("button", { name: "Klaxon" }));
        await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith(BLOB_URL));
    });

    it("affiche une erreur quand l'audio est indisponible", async () => {
        mockSubmissionsApi([], ({ url }) =>
            url.endsWith("/audio")
                ? Promise.resolve(Response.json({ error: {} }, { status: 404 }))
                : undefined,
        );
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        expect((await screen.findByRole("alert")).textContent).toBe("Audio indisponible.");
    });
});
