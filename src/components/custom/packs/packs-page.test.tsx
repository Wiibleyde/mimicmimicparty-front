import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    API,
    click,
    mockApi,
    renderPage,
    requestBody,
    resetServer,
    server,
} from "@/test/packs-page";
import { personalPack } from "@/test/personal-pack";

vi.mock("@tanstack/react-router", () => ({
    useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
        select({ location: { pathname: "/packs" } }),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

describe("PacksPage", () => {
    beforeEach(resetServer);
    afterEach(() => vi.restoreAllMocks());

    it("asks a visitor to sign in without calling the API", () => {
        const spy = mockApi();
        renderPage(null);
        expect(screen.getByText(/Connecte-toi pour créer/)).toBeInTheDocument();
        expect(spy).not.toHaveBeenCalled();
    });

    it("creates a pack and shows why the server refused one", async () => {
        const spy = mockApi();
        renderPage();
        await userEvent.type(screen.getByLabelText("Nom du nouveau pack"), " Animaux ");
        await click("Créer");
        await waitFor(() =>
            expect(requestBody(spy, "POST", "/me/packs")).toBe('{"name":"Animaux"}'),
        );
        await waitFor(() => expect(screen.getByLabelText("Nom du nouveau pack")).toHaveValue(""));

        server.overrides["POST /me/packs"] = () =>
            Response.json(
                { error: { code: "PACK_NAME_TAKEN", message: "Déjà pris" } },
                { status: 409 },
            );
        await userEvent.type(screen.getByLabelText("Nom du nouveau pack"), "Animaux");
        await click("Créer");
        expect(await screen.findByText("Déjà pris")).toBeInTheDocument();
    });

    it("renames a pack", async () => {
        const spy = mockApi();
        renderPage();
        await click("Modifier Mes rires");
        const field = screen.getByLabelText("Nom du pack");
        await userEvent.clear(field);
        await userEvent.type(field, "Fous rires");
        await click("Renommer");
        await waitFor(() =>
            expect(requestBody(spy, "PATCH", "/me/packs/mine")).toBe('{"name":"Fous rires"}'),
        );
    });

    it("deletes a pack only once confirmed", async () => {
        const spy = mockApi();
        renderPage();
        await click("Supprimer Mes rires");
        expect(spy.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(false);
        await click("Confirmer : supprimer Mes rires");
        await waitFor(() =>
            expect(spy).toHaveBeenCalledWith(
                `${API}/me/packs/mine`,
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
    });

    it("gives the focus back when a confirmation is cancelled", async () => {
        mockApi();
        renderPage();
        await click("Supprimer Mes rires");
        await click("Annuler");
        expect(screen.getByRole("button", { name: "Supprimer Mes rires" })).toHaveFocus();
    });

    it("shares with friends and creates a code", async () => {
        const spy = mockApi();
        renderPage();
        await click("Modifier Mes rires");
        await click("Partager avec tous mes amis");
        await waitFor(() =>
            expect(requestBody(spy, "PATCH", "/me/packs/mine")).toBe('{"visibility":"FRIENDS"}'),
        );
        server.overrides["POST /me/packs/mine/share-code"] = () => {
            server.pack = personalPack({ shareCode: "K7M2QX9P" });
            return Response.json(server.pack);
        };
        await click("Créer un code de partage");
        expect(await screen.findByText("K7M2QX9P")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Copier le code" })).toBeInTheDocument();
    });

    it("revokes the code once confirmed", async () => {
        server.pack = personalPack({ shareCode: "K7M2QX9P" });
        server.overrides["DELETE /me/packs/mine/share-code"] = () => {
            server.pack = personalPack();
            return Response.json(server.pack);
        };
        mockApi();
        renderPage();
        await click("Modifier Mes rires");
        await click("Révoquer le code");
        await click("Confirmer : révoquer le code");
        expect(
            await screen.findByRole("button", { name: "Créer un code de partage" }),
        ).toBeInTheDocument();
    });

    it("joins a shared pack by code and refuses a malformed one locally", async () => {
        const spy = mockApi();
        renderPage();
        expect(await screen.findByText("Klaxons - Bob (4 sons)")).toBeInTheDocument();
        await userEvent.type(screen.getByLabelText("Code de partage"), "nope");
        await click("Rejoindre");
        expect(await screen.findByText("Aucun pack ne correspond à ce code")).toBeInTheDocument();
        expect(requestBody(spy, "POST", "/me/shared-packs")).toBeUndefined();

        await userEvent.clear(screen.getByLabelText("Code de partage"));
        await userEvent.type(screen.getByLabelText("Code de partage"), "k7m2qx9p");
        await click("Rejoindre");
        await waitFor(() =>
            expect(requestBody(spy, "POST", "/me/shared-packs")).toBe('{"code":"K7M2QX9P"}'),
        );
    });

    it("shows the server message when a shared pack cannot be left", async () => {
        server.overrides["DELETE /me/shared-packs/shared"] = () =>
            Response.json(
                { error: { code: "PACK_NOT_FOUND", message: "Code jamais saisi" } },
                { status: 404 },
            );
        mockApi();
        renderPage();
        await click("Retirer Klaxons de Bob");
        expect(await screen.findByText("Code jamais saisi")).toBeInTheDocument();
    });
});
