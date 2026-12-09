FROM node:26-slim

WORKDIR /app

COPY package.json .
COPY package-lock.json .

RUN npm ci

COPY . .

ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=1024"

RUN npm run build

CMD ["bash", "-c", "node server/db/migrate.ts && npm start"]
