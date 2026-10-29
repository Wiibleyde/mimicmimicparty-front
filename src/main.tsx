import { ErrorBoundary } from "@sentry/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "@tanstack/react-router";
import { ErrorScreen } from "./components/custom/error-screen";
import { queryClient } from "./lib/query-client";
import { initSentry } from "./lib/sentry";
import { router } from "./router";

initSentry(router);

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Root element #root not found");

createRoot(rootElement).render(
    <StrictMode>
        <ErrorBoundary fallback={<ErrorScreen />}>
            <QueryClientProvider client={queryClient}>
                <RouterProvider router={router} />
            </QueryClientProvider>
        </ErrorBoundary>
    </StrictMode>,
);
