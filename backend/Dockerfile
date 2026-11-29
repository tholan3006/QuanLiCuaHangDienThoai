FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma

RUN npm ci
RUN npx prisma generate

COPY . .

RUN npm run build

EXPOSE 4000

CMD ["sh", "-c", "npx prisma db push --skip-generate && (node -e \"const { PrismaClient } = require('@prisma/client'); new PrismaClient().vAI_TRO.count().then(c => process.exit(c === 0 ? 2 : 0)).catch(() => process.exit(2))\" || npm run prisma:seed) && node dist/src/main"]
