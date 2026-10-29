import path from "node:path";
import { sentryVitePlugin } from "@sentry/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const uploadSourceMaps = Boolean(process.env.SENTRY_AUTH_TOKEN);

export default defineConfig({
    plugins: [
        tanstackRouter({
            target: "react",
            autoCodeSplitting: true,
        }),
        react(),
        tailwindcss(),
        uploadSourceMaps &&
            sentryVitePlugin({
                org: process.env.SENTRY_ORG,
                project: process.env.SENTRY_PROJECT,
                authToken: process.env.SENTRY_AUTH_TOKEN,
                release: { name: process.env.VITE_SENTRY_RELEASE },
                sourcemaps: { filesToDeleteAfterUpload: ["./dist/**/*.map"] },
                // Par défaut, un upload raté est seulement logué : la release partirait sans source maps.
                errorHandler: (err) => {
                    throw err;
                },
            }),
    ],
    build: {
        sourcemap: uploadSourceMaps ? "hidden" : false,
    },
    resolve: {
        alias: { "@": path.resolve(__dirname, "./src") },
    },
});
