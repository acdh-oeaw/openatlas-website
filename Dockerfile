# syntax=docker/dockerfile:1

# Exact versions resolved from the `devEngines` ranges in package.json.
ARG NODE_VERSION
ARG PNPM_VERSION

# Use musl to avoid sharp memory leaks with the glibc allocator.
# @see https://sharp.pixelplumbing.com/install#linux-memory-allocator
FROM node:${NODE_VERSION:?required}-alpine AS build

ARG PNPM_VERSION

ENV PNPM_HOME=/home/node/.local/share/pnpm
ENV PATH="$PNPM_HOME/bin:$PATH"
RUN npm install --global "pnpm@${PNPM_VERSION:?required}"

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./

ENV CI=true
# Node is supplied by the base image; runtime downloads are only needed locally.
ENV PNPM_CONFIG_RUNTIME=false
RUN pnpm fetch
RUN pnpm install --frozen-lockfile --offline --ignore-scripts

# Host dependencies and build output are excluded via .dockerignore.
COPY --chown=node:node ./ ./

# `nuxt prepare` (root `postinstall`) validates public environment variables.
ARG NUXT_PUBLIC_APP_BASE_URL
ARG NUXT_PUBLIC_APP_BOTS
ARG NUXT_PUBLIC_APP_GOOGLE_SITE_VERIFICATION
ARG NUXT_PUBLIC_APP_IMPRINT_CUSTOM_CONFIG
ARG NUXT_PUBLIC_APP_IMPRINT_SERVICE_BASE_URL
ARG NUXT_PUBLIC_APP_MATOMO_BASE_URL
ARG NUXT_PUBLIC_APP_MATOMO_ID
ARG NUXT_PUBLIC_APP_SERVICE_ID

RUN pnpm rebuild --pending

ENV NODE_ENV=production

RUN pnpm run build

FROM node:${NODE_VERSION}-alpine AS serve

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --from=build --chown=node:node /app/.output ./

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "./server/index.mjs"]
