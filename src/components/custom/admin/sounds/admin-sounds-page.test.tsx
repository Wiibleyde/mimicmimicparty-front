import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminSound } from "@/lib/api/admin-sounds";
import AdminSoundsPage from "./admin-sounds-page";

const sound = (id: string, name: string, active: boolean): AdminSound => ({
    id,
    name,
    aliases: [`${name}!`],
    category: "animaux",
    durationMs: 3200,
    featuresVersion: 1,
    active,
    playbackUrl: `/sounds/${id}/playback.mp3`,
});

const SOUNDS = [sound("1", "Chèvre", true), sound("2", "Klaxon", false)];

const mockApi = (patches: unknown[] = []) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        if (init?.method === "PATCH") {
            patches.push(JSON.parse(String(init.body)));
            return Response.json(SOUNDS[0]);
        }
        if (String(input).endsWith("/features")) {
            return Response.json({ error: { code: "SOUND_NOT_FOUND" } }, { status: 404 });
        }
        return Response.json({ sounds: SOUNDS });
    });

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminSoundsPage />
        </QueryClientProvider>,
    );

describe("AdminSoundsPage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("liste les sons et filtre les désactivés", async () => {
        mockApi();
        renderPage();
        expect(await screen.findByText("Chèvre")).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: "Désactivés · 1" }));
        expect(screen.queryByText("Chèvre")).toBeNull();
        expect(screen.getByText("Klaxon")).toBeTruthy();
    });

    it("envoie seulement les champs modifiés à l'enregistrement", async () => {
        const patches: unknown[] = [];
        mockApi(patches);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const name = screen.getByLabelText("Nom");
        await userEvent.clear(name);
        await userEvent.type(name, "Bouc");
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        await waitFor(() => expect(patches).toEqual([{ name: "Bouc" }]));
    });

    it("ouvre le formulaire d'ajout, envoi bloqué sans fichier", async () => {
        mockApi();
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "+ Ajouter un son" }));
        expect(screen.getByRole("heading", { name: "Ajouter un son" })).toBeTruthy();
        const submit = screen.getByRole("button", { name: "Ajouter le son" });
        expect((submit as HTMLButtonElement).disabled).toBe(true);
    });
});
