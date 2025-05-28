
FROM node:22-slim

RUN npm install -g pnpm@9.1.0

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000
ENV CLIENT_URL=https://intervue.svk77.com

# Copy root workspace definition and lockfile
COPY package.json pnpm-lock.yaml ./

COPY apps/server/package.json ./apps/server/package.json
COPY apps/server/tsconfig.json ./apps/server/tsconfig.json

RUN pnpm install --filter server --frozen-lockfile

COPY apps/server/src ./apps/server/src

RUN pnpm --filter server run build

EXPOSE 4000

CMD ["node", "apps/server/dist/index.js"]