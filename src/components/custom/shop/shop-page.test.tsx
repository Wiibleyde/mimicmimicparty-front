import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import type { ShopPack } from "@/lib/api/shop";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import ShopPage from "./shop-page";

vi.mock("@tanstack/react-router", () => ({
    useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
        select({ location: { pathname: "/shop" } }),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const pack = (overrides: Partial<ShopPack> = {}): ShopPack => ({
    id: "p1",
    name: "Cris d'animaux",
    soundCount: 8,
    coverUrl: null,
    previewUrl: "/sounds/s1/playback.mp3",
    owned: false,
    ...overrides,
});

const renderShop = (account: typeof FAKE_ACCOUNT | null, packs: ShopPack[] | Response) => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
        if (init?.method === "POST") return Response.json(pack({ owned: true }));
        return packs instanceof Response ? packs : Response.json({ packs });
    });
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <FakeAuth account={account}>
                    <ShopPage />
                </FakeAuth>
            </Toaster>
        </QueryClientProvider>,
    );
    return spy;
};

describe("ShopPage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("lets a visitor browse and preview, and invites them to sign in", async () => {
        renderShop(null, [pack()]);
        expect(await screen.findByText("Cris d'animaux")).toBeInTheDocument();
        expect(screen.getByText("Connecte-toi pour obtenir des packs.")).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "Écouter l'aperçu de Cris d'animaux" }),
        ).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Obtenir Cris d'animaux" })).toBeNull();
    });

    it("obtains a pack with the keyboard-reachable button", async () => {
        const spy = renderShop(FAKE_ACCOUNT, [pack()]);
        await userEvent.click(
            await screen.findByRole("button", { name: "Obtenir Cris d'animaux" }),
        );
        expect(
            spy.mock.calls.some(
                ([input, init]) =>
                    String(input).endsWith("/me/shop/packs/p1") && init?.method === "POST",
            ),
        ).toBe(true);
    });

    it("marks an obtained pack", async () => {
        renderShop(FAKE_ACCOUNT, [pack({ owned: true })]);
        expect(await screen.findByText("Obtenu")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Obtenir Cris d'animaux" })).toBeNull();
    });

    it("shows the empty and error states", async () => {
        renderShop(FAKE_ACCOUNT, []);
        expect(await screen.findByText("La boutique est vide pour le moment.")).toBeInTheDocument();
    });

    it("explains a failed load", async () => {
        renderShop(
            FAKE_ACCOUNT,
            Response.json(
                { error: { code: "X", message: "Boutique indisponible" } },
                { status: 500 },
            ),
        );
        expect(await screen.findByRole("alert")).toHaveTextContent("Boutique indisponible");
    });
});
