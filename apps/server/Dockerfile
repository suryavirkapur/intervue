FROM node:22-slim

RUN npm install -g pnpm@9.1.0

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000
ENV CLIENT_URL=http://localhost:3000

COPY package.json pnpm-lock.yaml ./

COPY server/package.json ./server/package.json
COPY server/tsconfig.json ./server/tsconfig.json

RUN pnpm install --filter server --frozen-lockfile

COPY server/src ./server/src

RUN pnpm --filter server run build

EXPOSE 4000

CMD ["node", "server/dist/index.js"]