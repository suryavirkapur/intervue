# apps/server/Dockerfile

# Using -slim variant for slightly smaller image
FROM node:22-slim

# Install pnpm version specified in your root package.json's packageManager field (pnpm@9.1.0)
RUN npm install -g pnpm@9.1.0

# Set the main working directory for the app (monorepo root context)
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000
# Update this with your actual client URL if deploying
ENV CLIENT_URL=https://intervue.svk77.com

# --- Monorepo Setup & Dependency Installation ---
# Copy root workspace definition (package.json) and lockfile (pnpm-lock.yaml)
COPY package.json pnpm-lock.yaml ./

# Copy ALL package.json files from the apps directory
# This ensures pnpm knows about all workspace packages for a full install
# Adjust the glob if your structure is different or you have more apps
COPY apps/**/package.json ./apps/ # This will create /app/apps/server/package.json etc.
# Specifically copy tsconfig for the server to its place if needed by root or other steps later
# (though for `pnpm run build` inside apps/server, it primarily uses its own tsconfig)
COPY apps/server/tsconfig.json ./apps/server/tsconfig.json


# Install ALL dependencies for the ENTIRE workspace.
# This ensures 'typescript' and other devDependencies for the server are installed.
# The build step later will run in the context of 'apps/server', but its
# dependencies are provisioned by this monorepo-aware install.
RUN pnpm install --frozen-lockfile
# Note: If you *only* wanted server dependencies and its direct workspace deps,
# you might use 'pnpm install --filter server... --include-workspace-root',
# but the goal here is to avoid --filter in the build script execution.

# --- Server Specific Build ---
# Copy the server's source code
COPY apps/server/src ./apps/server/src

# Change working directory to the server app's directory
WORKDIR /app/apps/server

# Build the TypeScript application from within the server's directory.
# pnpm, when run here, will use apps/server/package.json's "build" script ("tsc").
# It will find 'tsc' because the dependencies (including typescript) were installed
# into the shared node_modules by the root-level pnpm install.
RUN pnpm run build
# This effectively becomes `cd /app/apps/server && pnpm run build`

# --- Runtime Setup ---
# Set the working directory back to the app root or keep it in apps/server
# For CMD, it's often cleaner to refer to paths from the initial WORKDIR if possible,
# or ensure the path in CMD is relative to the final WORKDIR.
# If CMD is "node apps/server/dist/index.js", then WORKDIR /app is fine.
WORKDIR /app

# Expose the port
EXPOSE 4000

# Define the command to run the application
CMD ["node", "apps/server/dist/index.js"]