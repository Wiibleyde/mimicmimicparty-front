import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Call, mockSubmissionsApi, renderSubmissionsPage } from "@/test/admin-submissions-api";

const ALREADY_REVIEWED = Response.json(
    { error: { code: "ALREADY_REVIEWED", message: "Déjà traitée" } },
    { status: 409 },
);

describe("actions sur plusieurs propositions", () => {
    beforeEach(() => {
        URL.createObjectURL = vi.fn(() => "blob:audio");
        URL.revokeObjectURL = vi.fn();
    });
    afterEach(() => vi.restoreAllMocks());

    const startSlowAcceptOfFirst = async (calls: Call[]) => {
        let settleAccept: (response: Response) => void = () => undefined;
        mockSubmissionsApi(calls, ({ url }) =>
            url.endsWith("/1/accept")
                ? new Promise<Response>((resolve) => {
                      settleAccept = resolve;
                  })
                : undefined,
        );
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        await screen.findByRole("button", { name: "Analyse en cours..." });
        return (response: Response) => settleAccept(response);
    };

    const declineSecond = async () => {
        await userEvent.click(screen.getByRole("button", { name: "Klaxon" }));
        await userEvent.type(screen.getByLabelText("Motif ou modification demandée"), "Non");
        await userEvent.click(screen.getByRole("button", { name: "Refuser" }));
    };

    it("garde l'acceptation en cours de la première quand on refuse la seconde", async () => {
        const calls: Call[] = [];
        const settle = await startSlowAcceptOfFirst(calls);
        await declineSecond();
        await waitFor(() => expect(calls.some((c) => c.url.endsWith("/2/decline"))).toBe(true));
        await userEvent.click(screen.getByRole("button", { name: "Chèvre" }));
        const accept = await screen.findByRole("button", { name: "Analyse en cours..." });
        expect((accept as HTMLButtonElement).disabled).toBe(true);
        settle(Response.json({}));
    });

    it("affiche l'erreur de la première, arrivée pendant qu'on regardait la seconde", async () => {
        const calls: Call[] = [];
        const settle = await startSlowAcceptOfFirst(calls);
        await declineSecond();
        await userEvent.click(screen.getByRole("button", { name: "Chèvre" }));
        settle(ALREADY_REVIEWED.clone());
        expect((await screen.findByRole("alert")).textContent).toBe("Déjà traitée");
        const accept = screen.getByRole("button", { name: "Accepter" });
        expect((accept as HTMLButtonElement).disabled).toBe(false);
    });
});
