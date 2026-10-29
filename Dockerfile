FROM oven/bun:1.4.2-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM deps AS build
ARG VITE_WS_URL
ARG VITE_API_URL
ARG VITE_SENTRY_DSN
ARG APP_VERSION=dev
ARG SENTRY_ORG
ARG SENTRY_PROJECT
ENV VITE_WS_URL=$VITE_WS_URL
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN
ENV VITE_SENTRY_RELEASE=$APP_VERSION
COPY . .
# Jeton Sentry en secret BuildKit, fourni seulement lors d'une release : sans lui, les source maps ne sont pas envoyées.
# Les .map sont supprimées même si le plugin Sentry ne l'a pas fait : nginx servirait tout dist/.
RUN --mount=type=secret,id=sentry_auth_token \
    SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_auth_token 2>/dev/null)" bun run build \
    && find dist -name '*.map' -delete

FROM nginxinc/nginx-unprivileged:alpine AS runtime
USER root
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
ARG APP_VERSION=dev
RUN printf '{"version":"%s"}\n' "$APP_VERSION" > /usr/share/nginx/html/version.json
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1:8080/ || exit 1
