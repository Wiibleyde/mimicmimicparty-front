import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    click,
    mockApi,
    renderPage,
    requestBody,
    resetServer,
    server,
    sound,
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

const refusal = (status: number, message: string) => () =>
    Response.json({ error: { code: "REFUSED", message } }, { status });

const chooseSound = async (fileName = "cri.mp3") =>
    userEvent.upload(
        document.querySelector<HTMLInputElement>("input[type=file]") as HTMLInputElement,
        new File([new Uint8Array(10)], fileName, { type: "audio/mpeg" }),
    );

const deferUpload = () => {
    let finishUpload = (_: Response) => {};
    const uploading = new Promise<Response>((resolve) => {
        finishUpload = resolve;
    });
    server.overrides["POST /me/sounds"] = () => uploading;
    return (response: Response) => finishUpload(response);
};

describe("PacksPage sounds", () => {
    beforeEach(() => {
        resetServer();
        URL.createObjectURL = vi.fn(() => "blob:preview");
        URL.revokeObjectURL = vi.fn();
    });
    afterEach(() => vi.restoreAllMocks());

    it("adds a sound to the list the server has, not to a stale one", async () => {
        const spy = mockApi();
        server.overrides["GET /me/packs/mine"] = () =>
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
        server.pack = personalPack({ soundIds: ["gone", "rire"], activeSoundCount: 1 });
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
        server.overrides["POST /me/sounds"] = () =>
            Response.json(sound("new", "cri"), { status: 201 });
        renderPage();
        await click("Modifier Mes rires");
        await chooseSound();
        await click("Envoyer et ajouter au pack");
        await waitFor(() =>
            expect(requestBody(spy, "PUT", "/me/packs/mine/sounds")).toBe('{"soundIds":["new"]}'),
        );
        expect((requestBody(spy, "POST", "/me/sounds") as FormData).get("name")).toBe("cri");
    });

    it("still adds the sound when the editor is closed during the upload", async () => {
        const spy = mockApi();
        const finishUpload = deferUpload();
        renderPage();
        await click("Modifier Mes rires");
        await chooseSound();
        await click("Envoyer et ajouter au pack");
        await click("Fermer Mes rires");
        finishUpload(Response.json(sound("new", "cri"), { status: 201 }));
        await waitFor(() =>
            expect(requestBody(spy, "PUT", "/me/packs/mine/sounds")).toBe('{"soundIds":["new"]}'),
        );
    });

    it("reports a failed upload even once the editor is closed", async () => {
        mockApi();
        const finishUpload = deferUpload();
        renderPage();
        await click("Modifier Mes rires");
        await chooseSound();
        await click("Envoyer et ajouter au pack");
        await click("Fermer Mes rires");
        finishUpload(refusal(422, "Son muet")());
        expect(await screen.findByText("Son muet")).toBeInTheDocument();
    });

    it("empties the form when only the addition to the pack fails", async () => {
        mockApi();
        server.overrides["POST /me/sounds"] = () =>
            Response.json(sound("new", "cri"), { status: 201 });
        server.overrides["PUT /me/packs/mine/sounds"] = refusal(422, "Ajout refusé");
        renderPage();
        await click("Modifier Mes rires");
        await chooseSound();
        await click("Envoyer et ajouter au pack");
        expect(await screen.findByText("Ajout refusé")).toBeInTheDocument();
        await waitFor(() => expect(screen.getByLabelText("Nom du son")).toHaveValue(""));
    });

    it("cuts a long file name to the limit of the server", async () => {
        mockApi();
        renderPage();
        await click("Modifier Mes rires");
        await chooseSound(`${"a".repeat(80)}.mp3`);
        expect(screen.getByLabelText("Nom du son")).toHaveValue("a".repeat(60));
    });

    it("does not call a sound unavailable when the library failed to load", async () => {
        server.pack = personalPack({ soundIds: ["chat"], activeSoundCount: 1 });
        server.overrides["GET /sounds?page=1&pageSize=100"] = refusal(500, "Panne");
        mockApi();
        renderPage();
        await click("Modifier Mes rires");
        expect(await screen.findByText("Son non chargé")).toBeInTheDocument();
        expect(screen.queryByText("Son indisponible")).not.toBeInTheDocument();
    });

    it("keeps a reported sound listed and shows why it cannot be deleted", async () => {
        server.overrides["DELETE /me/sounds/rire"] = () =>
            Response.json(
                { error: { code: "SOUND_REPORTED", message: "Ce son est signalé" } },
                { status: 409 },
            );
        mockApi();
        renderPage();
        await click("Supprimer Mon rire de tous mes packs");
        await click("Confirmer : supprimer Mon rire de tous mes packs");
        expect(await screen.findByText("Ce son est signalé")).toBeInTheDocument();
        expect(screen.getByText("Mon rire")).toBeInTheDocument();
    });
});
