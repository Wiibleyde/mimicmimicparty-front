import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: { "@": path.resolve(import.meta.dirname, "./src") },
    },
    test: {
        // Monter jsdom coûte plus que les tests eux-mêmes : seuls les composants et les hooks le chargent.
        // Un autre test qui a besoin du navigateur (storage, ...) le demande avec `// @vitest-environment jsdom`.
        projects: [
            {
                test: {
                    name: "dom",
                    environment: "jsdom",
                    setupFiles: ["./src/test/setup.ts"],
                    include: ["src/**/*.test.tsx", "src/hooks/**/*.test.ts"],
                },
            },
            {
                test: {
                    name: "node",
                    environment: "node",
                    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
                    exclude: ["src/hooks/**"],
                },
            },
        ],
        coverage: {
            provider: "v8",
            reporter: ["lcov", "text-summary"],
            reportsDirectory: "reports/coverage",
            include: ["src/**/*.{ts,tsx}"],
            exclude: [
                "src/components/ui/**",
                "src/routeTree.gen.ts",
                "src/test/**",
                "src/**/*.test.{ts,tsx}",
                "src/**/*.d.ts",
            ],
        },
    },
});
