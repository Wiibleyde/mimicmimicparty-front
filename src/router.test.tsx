import {
    createMemoryHistory,
    createRootRoute,
    createRouter,
    RouterProvider,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { errorReporter } from "./lib/sentry";
import { routeErrorHandling } from "./router";

vi.mock("./lib/sentry", () => ({ errorReporter: { capture: vi.fn(), warn: vi.fn() } }));

describe("routeErrorHandling", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("reports a render error once with its component stack and shows the fallback screen", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const rootRoute = createRootRoute({
            component: () => {
                throw new Error("boom");
            },
        });
        const router = createRouter({
            routeTree: rootRoute,
            history: createMemoryHistory({ initialEntries: ["/"] }),
            ...routeErrorHandling,
        });

        render(<RouterProvider router={router} />);

        expect(
            await screen.findByRole("heading", { name: "Oups, le jeu a planté" }),
        ).toBeInTheDocument();
        expect(errorReporter.capture).toHaveBeenCalledOnce();
        expect(errorReporter.capture).toHaveBeenCalledWith(
            expect.objectContaining({ message: "boom" }),
            expect.any(String),
        );
    });
});
