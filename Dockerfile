# ============================================================================
# Stage 1: Dependencies
# ============================================================================
FROM node:24-alpine AS dependencies

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (both prod and dev for build)
RUN npm ci

# ============================================================================
# Stage 2: Builder
# ============================================================================
FROM node:24-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies
RUN npm ci

# Copy source code
COPY tsconfig.json .
COPY src ./src

# Build the application
RUN npm run build

# ============================================================================
# Stage 3: Production
# ============================================================================
FROM node:24-alpine AS production

WORKDIR /app

RUN apk add --no-cache dumb-init

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy package files
COPY package*.json ./

# ✅ Copy node_modules WITH devDeps
COPY --from=builder /app/node_modules ./node_modules

# ✅ Copy tsconfig (required by ts-node / tsconfig-paths)
COPY tsconfig.json ./

# ✅ Copy source code (required by migration command)
COPY src ./src

# Copy compiled app
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

USER nodejs

EXPOSE 4002

ENTRYPOINT ["dumb-init", "--"]

CMD ["sh","-c","npm run migration:run && node dist/server.js"]