# apps/server/Dockerfile

# Using -slim variant for slightly smaller image
FROM node:22-slim

# Set the main working directory for the app (monorepo root context)
WORKDIR /app

# ENV NODE_ENV=production
ENV PORT=4000
# Update this with your actual client URL if deploying
ENV CLIENT_URL=https://intervue.svk77.com

# --- Monorepo Setup & Dependency Installation ---
# Copy root workspace definition (package.json) and lockfile
COPY package.json package-lock.json ./

# Copy ALL package.json files from the apps directory
# This ensures npm knows about all workspace packages for a full install
COPY apps/server/package.json ./apps/server/package.json
COPY apps/server/tsconfig.json ./apps/server/tsconfig.json
COPY apps/client/package.json ./apps/client/package.json

# Install ALL dependencies for the ENTIRE workspace.
RUN npm install --workspaces --include-workspace-root

# --- Server Specific Build ---
# Copy the server's source code
COPY apps/server/src ./apps/server/src

# Change working directory to the server app's directory
WORKDIR /app/apps/server

# Build the TypeScript application from within the server's directory.
RUN npm run build

# --- Runtime Setup ---
WORKDIR /app

# Expose the port
EXPOSE 4000

# Define the command to run the application
CMD ["node", "apps/server/dist/index.js"]