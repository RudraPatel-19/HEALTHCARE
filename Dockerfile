# Multi-stage build for production-ready containerized deploy
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and lockfile
COPY package*.json ./
COPY package-lock.json* ./
COPY bun.lock* ./

# Install dependencies
RUN npm ci || npm install

# Copy source code and build config
COPY . .

# Run Vite build to compile SSR assets & static assets via Nitro
RUN npm run build

# Production runner stage
FROM node:20-alpine AS runner

WORKDIR /app

# Only copy build output and necessary files
COPY --from:builder /app/.output ./.output
COPY --from:builder /app/package.json ./package.json

# Expose Nitro's default port 3000
EXPOSE 3000

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Start server
CMD ["node", ".output/server/index.mjs"]
