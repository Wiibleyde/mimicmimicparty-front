import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import type { PersonalPack } from "@/lib/api/personal-packs";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import { personalPack, sharedPack } from "@/test/personal-pack";
import PacksPage from "./packs-page";

vi.mock("@tanstack/react-router", () => ({
    useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
        select({ location: { pathname: "/packs" } }),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const API = "http://localhost:3000";
const sound = (id: string, name: string) => ({
    id,
    name,
    playbackUrl: `/sounds/${id}/playback.mp3`,
});

let pack: PersonalPack;
let overrides: Record<string, () => Response>;

const respond = (request: string) => {
    if (overrides[request]) return overrides[request]();
    switch (request) {
        case "GET /me/packs":
            return Response.json({ packs: [pack] });
        case "GET /me/shared-packs":
            return Response.json({ packs: [sharedPack()] });
        case "GET /me/sounds":
            return Response.json({ sounds: [sound("rire", "Mon rire")] });
        case "GET /sounds?page=1&pageSize=100":
            return Response.json({ items: [sound("chat", "Chat")], total: 1 });
        default:
            return Response.json(pack);
    }
};

const mockApi = () =>
    vi
        .spyOn(globalThis, "fetch")
        .mockImplementation(async (input, init) =>
            respond(`${init?.method ?? "GET"} ${String(input).replace(API, "")}`),
        );

type FetchSpy = ReturnType<typeof mockApi>;

const requestBody = (spy: FetchSpy, method: string, path: string) =>
    spy.mock.calls.find(
        ([input, init]) => init?.method === method && String(input) === `${API}${path}`,
    )?.[1]?.body;

const renderPage = (account: typeof FAKE_ACCOUNT | null = FAKE_ACCOUNT) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <FakeAuth account={account}>
                    <PacksPage />
                </FakeAuth>
            </Toaster>
        </QueryClientProvider>,
    );

const click = async (name: string) => userEvent.click(await screen.findByRole("button", { name }));

describe("PacksPage", () => {
    beforeEach(() => {
        pack = personalPack();
        overrides = {};
        URL.createObjectURL = vi.fn(() => "blob:preview");
        URL.revokeObjectURL = vi.fn();
    });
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

        overrides["POST /me/packs"] = () =>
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

    it("adds a sound to the list the server has, not to a stale one", async () => {
        const spy = mockApi();
        overrides["GET /me/packs/mine"] = () =>
            Response.json(personalPack({ soundIds: ["added-elsewhere"] }));
        renderPage();
        await click("Modifier Mes rires");
        await click("Ajouter Chat au pack");
        await waitFor(() =>
            expect(requestBody(spy, "PUT", "/me/packs/mine/sounds")).toBe(
                '{"soundIds":["added-elsewhere","chat"]}',
            ),
        );
    });

    it("removes a sound, even one that is no longer available", async () => {
        pack = personalPack({ soundIds: ["gone", "rire"], activeSoundCount: 1 });
        const spy = mockApi();
        renderPage();
        await click("Modifier Mes rires");
        await click("Retirer Son indisponible du pack");
        await waitFor(() =>
            expect(requestBody(spy, "PUT", "/me/packs/mine/sounds")).toBe('{"soundIds":["rire"]}'),
        );
    });

    it("uploads a sound then adds it to the pack", async () => {
        const spy = mockApi();
        overrides["POST /me/sounds"] = () => Response.json(sound("new", "cri"), { status: 201 });
        renderPage();
        await click("Modifier Mes rires");
        const input = document.querySelector<HTMLInputElement>("input[type=file]");
        await userEvent.upload(
            input as HTMLInputElement,
            new File([new Uint8Array(10)], "cri.mp3", { type: "audio/mpeg" }),
        );
        await click("Envoyer et ajouter au pack");
        await waitFor(() =>
            expect(requestBody(spy, "PUT", "/me/packs/mine/sounds")).toBe('{"soundIds":["new"]}'),
        );
        expect((requestBody(spy, "POST", "/me/sounds") as FormData).get("name")).toBe("cri");
    });

    it("shares with friends and creates a code", async () => {
        const spy = mockApi();
        renderPage();
        await click("Modifier Mes rires");
        await click("Partager avec tous mes amis");
        await waitFor(() =>
            expect(requestBody(spy, "PATCH", "/me/packs/mine")).toBe('{"visibility":"FRIENDS"}'),
        );
        overrides["POST /me/packs/mine/share-code"] = () => {
            pack = personalPack({ shareCode: "K7M2QX9P" });
            return Response.json(pack);
        };
        await click("Créer un code de partage");
        expect(await screen.findByText("K7M2QX9P")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Copier le code" })).toBeInTheDocument();
    });

    it("revokes the code once confirmed", async () => {
        pack = personalPack({ shareCode: "K7M2QX9P" });
        overrides["DELETE /me/packs/mine/share-code"] = () => {
            pack = personalPack();
            return Response.json(pack);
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
        overrides["DELETE /me/shared-packs/shared"] = () =>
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
