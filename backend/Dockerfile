
# Stage 1: Build the NestJS application
FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build NestJS application
RUN npm run build

# Remove development dependencies
RUN npm prune --omit=dev


# Stage 2: Production runtime
FROM node:20-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production

# Copy production dependencies and generated application
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json

# NestJS port
EXPOSE 5000

# Start the application
CMD ["node", "dist/main.js"]
