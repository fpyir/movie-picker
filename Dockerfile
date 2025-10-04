FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./
COPY apps/frontend/package*.json ./apps/frontend/
COPY apps/backend/package*.json ./apps/backend/

RUN npm install

COPY apps/frontend ./apps/frontend
COPY apps/backend ./apps/backend

RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app

RUN apk add --no-cache sqlite

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/apps/backend/package*.json ./apps/backend/

WORKDIR /app/apps/backend
RUN npm install --production

COPY --from=builder /app/apps/backend/src ./src
COPY --from=builder /app/apps/backend/prisma ./prisma
COPY --from=builder /app/apps/frontend/dist ../frontend/dist

RUN npx prisma generate

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
