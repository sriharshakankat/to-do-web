# Production image: Next.js app (better-sqlite3 needs glibc, so use Debian slim)
FROM node:20-slim

WORKDIR /app

# Build tools in case better-sqlite3 needs to compile (usually prebuilt)
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json yarn.lock* ./
RUN yarn install --frozen-lockfile

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN yarn build

RUN mkdir -p /app/data

EXPOSE 3000

CMD ["yarn", "start"]
