import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type Call, mockSubmissionsApi, renderSubmissionsPage } from "@/test/admin-submissions-api";

const rowNames = () =>
    screen
        .getAllByRole("button", { pressed: false })
        .map((button) => button.textContent)
        .filter((text) => text === "Chèvre" || text === "Klaxon");

describe("AdminSubmissionsPage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("demande les propositions en attente par défaut, les plus anciennes d'abord", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls);
        renderSubmissionsPage();
        await screen.findByText("Chèvre");
        expect(calls[0].url).toContain("status=PENDING");
        expect(rowNames()).toEqual(["Chèvre", "Klaxon"]);
        await userEvent.click(screen.getByRole("button", { name: "Inverser l'ordre de la page" }));
        expect(rowNames()).toEqual(["Klaxon", "Chèvre"]);
    });

    it("filtre par statut côté serveur, toutes les propositions sans statut", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls);
        renderSubmissionsPage();
        await screen.findByText("Chèvre");
        await userEvent.click(screen.getByRole("button", { name: "Refusées" }));
        await waitFor(() =>
            expect(calls.some((c) => c.url.includes("status=REJECTED"))).toBe(true),
        );
        await userEvent.click(screen.getByRole("button", { name: "Toutes" }));
        await waitFor(() => expect(calls.some((c) => !c.url.includes("status="))).toBe(true));
    });

    it("accepte avec les seules corrections de l'éditeur", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls);
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const name = screen.getByLabelText("Nom");
        await userEvent.clear(name);
        await userEvent.type(name, "Bouc");
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        await waitFor(() =>
            expect(calls).toContainEqual(
                expect.objectContaining({
                    method: "POST",
                    url: "http://localhost:3000/admin/submissions/1/accept",
                    body: { name: "Bouc" },
                }),
            ),
        );
    });

    it("refuse avec un motif obligatoire", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls);
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const refuse = screen.getByRole("button", { name: "Refuser" });
        expect((refuse as HTMLButtonElement).disabled).toBe(true);
        await userEvent.type(screen.getByLabelText("Motif ou modification demandée"), "Trop fort");
        await userEvent.click(refuse);
        await waitFor(() =>
            expect(calls).toContainEqual(
                expect.objectContaining({
                    method: "POST",
                    url: "http://localhost:3000/admin/submissions/1/decline",
                    body: { status: "REJECTED", comment: "Trop fort" },
                }),
            ),
        );
    });

    it("demande une modification avec un commentaire", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls);
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Klaxon" }));
        await userEvent.type(screen.getByLabelText("Motif ou modification demandée"), "Couper");
        await userEvent.click(screen.getByRole("button", { name: "Demander une modification" }));
        await waitFor(() =>
            expect(calls).toContainEqual(
                expect.objectContaining({
                    method: "POST",
                    url: "http://localhost:3000/admin/submissions/2/decline",
                    body: { status: "NEEDS_CHANGES", comment: "Couper" },
                }),
            ),
        );
    });

    it("limite le nom à 60 caractères et la catégorie à 40", async () => {
        mockSubmissionsApi();
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        expect(screen.getByLabelText("Nom").getAttribute("maxlength")).toBe("60");
        expect(screen.getByLabelText("Catégorie").getAttribute("maxlength")).toBe("40");
    });

    it("recharge la liste après un refus du back (déjà traitée)", async () => {
        const calls: Call[] = [];
        mockSubmissionsApi(calls, ({ method }) =>
            method === "POST"
                ? Promise.resolve(
                      Response.json(
                          { error: { code: "ALREADY_REVIEWED", message: "Déjà traitée" } },
                          { status: 409 },
                      ),
                  )
                : undefined,
        );
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const lists = () => calls.filter((c) => c.method === "GET" && !c.url.endsWith("/audio"));
        const before = lists().length;
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        expect((await screen.findByRole("alert")).textContent).toBe("Déjà traitée");
        await waitFor(() => expect(lists().length).toBeGreaterThan(before));
    });

    it("garde le panneau et l'erreur quand la liste rechargée ne contient plus la proposition", async () => {
        let reloaded = false;
        mockSubmissionsApi([], ({ method, url }) => {
            if (method === "POST") {
                reloaded = true;
                return Promise.resolve(
                    Response.json(
                        { error: { code: "ALREADY_REVIEWED", message: "Déjà traitée" } },
                        { status: 409 },
                    ),
                );
            }
            return reloaded && !url.endsWith("/audio")
                ? Promise.resolve(Response.json({ items: [], total: 0, page: 1, pageSize: 20 }))
                : undefined;
        });
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        expect((await screen.findByRole("alert")).textContent).toBe("Déjà traitée");
    });

    it("masque les actions d'une proposition qui n'est plus dans la liste", async () => {
        let reloaded = false;
        mockSubmissionsApi([], ({ method, url }) => {
            if (method === "POST") {
                reloaded = true;
                return Promise.resolve(
                    Response.json(
                        { error: { code: "ALREADY_REVIEWED", message: "Déjà traitée" } },
                        { status: 409 },
                    ),
                );
            }
            return reloaded && !url.endsWith("/audio")
                ? Promise.resolve(Response.json({ items: [], total: 0, page: 1, pageSize: 20 }))
                : undefined;
        });
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        await screen.findByText("Déjà traitée");
        await waitFor(() => expect(screen.queryByRole("button", { name: "Accepter" })).toBeNull());
    });

    it("ferme le panneau au changement de filtre", async () => {
        mockSubmissionsApi();
        renderSubmissionsPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await screen.findByRole("region", { name: "Modérer Chèvre" });
        await userEvent.click(screen.getByRole("button", { name: "Refusées" }));
        expect(screen.queryByRole("region", { name: "Modérer Chèvre" })).toBeNull();
    });

    it("indique l'ordre inversé", async () => {
        mockSubmissionsApi();
        renderSubmissionsPage();
        await screen.findByText("Chèvre");
        const reverse = screen.getByRole("button", { name: "Inverser l'ordre de la page" });
        expect(reverse.getAttribute("aria-pressed")).toBe("false");
        await userEvent.click(reverse);
        expect(reverse.getAttribute("aria-pressed")).toBe("true");
    });
});
