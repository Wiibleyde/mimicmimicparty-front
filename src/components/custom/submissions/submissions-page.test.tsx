import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import type { MySubmission } from "@/lib/api/submissions";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import SubmissionsPage from "./submissions-page";

vi.mock("@/hooks/audio/use-audio-player", async () => ({
    useAudioPlayer: vi.fn((await import("@/test/fake-audio-player")).idlePlayer),
}));

vi.mock("@tanstack/react-router", () => ({
    useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
        select({ location: { pathname: "/submissions" } }),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const submission = (overrides: Partial<MySubmission>): MySubmission => ({
    id: "1",
    name: "Chèvre",
    category: null,
    source: null,
    status: "PENDING",
    reviewComment: null,
    reviewedAt: null,
    soundId: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
});

const LIST = [
    submission({}),
    submission({ id: "2", name: "Klaxon", status: "REJECTED", reviewComment: "Trop bruité" }),
];

const renderPage = (account: typeof FAKE_ACCOUNT | null = FAKE_ACCOUNT) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <FakeAuth account={account}>
                    <SubmissionsPage />
                </FakeAuth>
            </Toaster>
        </QueryClientProvider>,
    );

const mockApi = (post: () => Response = () => Response.json(LIST[0], { status: 201 })) =>
    vi
        .spyOn(globalThis, "fetch")
        .mockImplementation(async (_input, init) =>
            init?.method === "POST"
                ? post()
                : Response.json({ items: LIST, total: LIST.length, page: 1, pageSize: 20 }),
        );

const chooseFile = async (name = "chevre.mp3") => {
    const input = document.querySelector<HTMLInputElement>("input[type=file]");
    await userEvent
        .setup({ applyAccept: false })
        .upload(input as HTMLInputElement, new File([new Uint8Array(10)], name));
};

describe("SubmissionsPage", () => {
    beforeEach(() => {
        URL.createObjectURL = vi.fn(() => "blob:preview");
        URL.revokeObjectURL = vi.fn();
    });
    afterEach(() => vi.restoreAllMocks());

    it("invite un visiteur à se connecter sans appeler l'API", () => {
        const fetchSpy = mockApi();
        renderPage(null);
        for (const link of screen.getAllByRole("button", { name: "Se connecter" })) {
            expect(link).toHaveAttribute("href", "/login");
        }
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("liste les propositions avec leur statut et le motif de refus", async () => {
        mockApi();
        renderPage();
        expect(await screen.findByText("Chèvre")).toBeInTheDocument();
        expect(screen.getByText("En attente")).toBeInTheDocument();
        expect(screen.getByText("Refusée")).toBeInTheDocument();
        expect(screen.getByText("Motif : Trop bruité")).toBeInTheDocument();
    });

    it("préremplit le nom depuis le fichier et propose un aperçu audio", async () => {
        mockApi();
        renderPage();
        await chooseFile("klaxon.mp3");
        expect(screen.getByLabelText("Nom du son")).toHaveValue("klaxon");
        expect(
            screen.getByRole("button", { name: "Écouter : Aperçu du son proposé" }),
        ).toBeInTheDocument();
        expect(useAudioPlayer).toHaveBeenCalledWith("blob:preview");
    });

    it("envoie le fichier, le nom et la catégorie en multipart", async () => {
        const fetchSpy = mockApi();
        renderPage();
        await chooseFile("chevre.mp3");
        await userEvent.type(screen.getByLabelText("Catégorie (facultatif)"), "animaux");
        await userEvent.click(screen.getByRole("button", { name: "Proposer ce son" }));
        await screen.findByText("Proposition envoyée, un modérateur va l'écouter.");
        const post = fetchSpy.mock.calls.find(([, init]) => init?.method === "POST");
        expect(String(post?.[0])).toBe("http://localhost:3000/submissions");
        const body = post?.[1]?.body as FormData;
        expect((body.get("file") as File).name).toBe("chevre.mp3");
        expect(body.get("name")).toBe("chevre");
        expect(body.get("category")).toBe("animaux");
        expect(body.has("source")).toBe(false);
        expect(screen.getByLabelText("Nom du son")).toHaveValue("");
    });

    it("affiche le message du serveur quand l'envoi est refusé", async () => {
        mockApi(() =>
            Response.json(
                { error: { code: "DUPLICATE_SOUND", message: "Ce son est déjà proposé" } },
                { status: 409 },
            ),
        );
        renderPage();
        await chooseFile();
        await userEvent.click(screen.getByRole("button", { name: "Proposer ce son" }));
        expect(await screen.findByText("Ce son est déjà proposé")).toBeInTheDocument();
        expect(screen.getByLabelText("Nom du son")).toHaveValue("chevre");
    });

    it("refuse un fichier d'un format inconnu avant tout envoi", async () => {
        mockApi();
        renderPage();
        await chooseFile("notes.txt");
        expect(screen.getByText("Formats acceptés : MP3, WAV, OGG, FLAC")).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.getByRole("button", { name: "Proposer ce son" })).toBeDisabled(),
        );
    });
});
