import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import type { AdminReport } from "@/lib/api/admin-reports";
import AdminReportsPage from "./admin-reports-page";

vi.mock("@/hooks/audio/use-audio-player", async () => ({
    useAudioPlayer: vi.fn((await import("@/test/fake-audio-player")).idlePlayer),
}));

const report = (id: string, overrides: Partial<AdminReport> = {}): AdminReport => ({
    id,
    reporterNickname: `Joueur ${id}`,
    targetType: "PLAYER",
    reportedUserId: "u1",
    reportedNickname: "Bob",
    soundId: null,
    roomCode: "ABCD",
    roundId: "r1",
    reason: "OFFENSIVE_AUDIO",
    comment: null,
    createdAt: `2026-12-10T10:00:0${id}.000Z`,
    audioUrl: null,
    ...overrides,
});

const REPORTS = [
    report("1", { reportedUserId: "u2", reportedNickname: "Alice", comment: "Insultes" }),
    report("2", { audioUrl: "/admin/reports/2/audio" }),
    report("3"),
];

const listResponse = (items: AdminReport[], page: number, total: number, pageSize = 100) =>
    Response.json({ items, total, page, pageSize });

const mockApi = (
    requests: string[],
    pages: (page: number) => Response | undefined = () => undefined,
) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
        const url = String(input);
        requests.push(url);
        if (url.includes("/audio")) {
            return new Response("mp3", { headers: { "Content-Type": "audio/mpeg" } });
        }
        const page = Number(new URL(url).searchParams.get("page"));
        return pages(page) ?? listResponse(REPORTS, 1, 3);
    });

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminReportsPage />
        </QueryClientProvider>,
    );

describe("AdminReportsPage", () => {
    beforeEach(() => {
        URL.createObjectURL = vi.fn(() => "blob:report-audio");
        URL.revokeObjectURL = vi.fn();
    });
    afterEach(() => vi.restoreAllMocks());

    it("liste les signalements ouverts, le plus signalé en premier", async () => {
        const requests: string[] = [];
        mockApi(requests);
        renderPage();
        const targets = await screen.findAllByRole("button", { pressed: false });
        expect(targets.map((target) => target.textContent)).toEqual(["Bob", "Alice"]);
        expect(requests[0]).toContain("status=OPEN");
        expect(screen.getAllByText("Imitation")).toHaveLength(2);
    });

    it("charge toutes les pages pour des compteurs justes", async () => {
        const requests: string[] = [];
        mockApi(requests, (page) =>
            page === 2
                ? listResponse([report("4"), report("5")], 2, 5, 100)
                : listResponse(REPORTS, 1, 5, 100),
        );
        renderPage();
        expect(await screen.findByText("5 signalements ouverts")).toBeTruthy();
        expect(requests.filter((url) => url.includes("/admin/reports?"))).toHaveLength(2);
        expect(screen.getByText("4")).toBeTruthy();
    });

    it("affiche le contexte et charge l'imitation du groupe sélectionné", async () => {
        const requests: string[] = [];
        mockApi(requests);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Bob" }));
        expect(screen.getByText("Joueur 2")).toBeTruthy();
        expect(screen.getByText("Joueur 3")).toBeTruthy();
        expect(
            await screen.findByRole("button", { name: "Écouter : Imitation signalée" }),
        ).toBeTruthy();
        expect(requests.some((url) => url.endsWith("/admin/reports/2/audio"))).toBe(true);
    });

    it("libère l'URL de l'imitation quand le groupe change", async () => {
        mockApi([]);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Bob" }));
        await screen.findByRole("button", { name: "Écouter : Imitation signalée" });
        await userEvent.click(screen.getByRole("button", { name: "Alice" }));
        await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:report-audio"));
    });

    it("signale l'absence d'imitation conservée", async () => {
        mockApi([]);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Alice" }));
        expect(screen.getByText("Insultes")).toBeTruthy();
        expect(screen.getByText("Aucune imitation conservée.")).toBeTruthy();
    });

    it("lit le son signalé et montre la salle de chaque signalement", async () => {
        const sound = {
            targetType: "SOUND" as const,
            soundId: "s1",
            reportedUserId: null,
            reportedNickname: null,
            roundId: null,
        };
        mockApi([], () =>
            listResponse([report("1", sound), report("2", { ...sound, roomCode: "WXYZ" })], 1, 2),
        );
        renderPage();
        expect(await screen.findByText("2 salles")).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: "Son s1" }));
        expect(screen.getByRole("button", { name: "Écouter : Son signalé" })).toBeTruthy();
        expect(useAudioPlayer).toHaveBeenCalledWith("http://localhost:3000/sounds/s1/playback.mp3");
        expect(screen.getByText("ABCD")).toBeTruthy();
        expect(screen.getByText("WXYZ")).toBeTruthy();
    });

    it("n'affiche que l'erreur quand la liste échoue", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue(
            Response.json({ error: { code: "FORBIDDEN", message: "Interdit" } }, { status: 403 }),
        );
        renderPage();
        expect((await screen.findByRole("alert")).textContent).toBe("Interdit");
        expect(screen.queryByText("Aucun signalement ouvert.")).toBeNull();
    });

    it("explique un échec réseau de l'imitation", async () => {
        vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
            if (String(input).includes("/audio")) throw new TypeError("Failed to fetch");
            return listResponse(REPORTS, 1, 3);
        });
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Bob" }));
        expect((await screen.findByRole("alert")).textContent).toBe(
            "Impossible de joindre le serveur.",
        );
    });
});
