# Stage 1: Build the application
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve static output
FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve --silent
COPY --from=builder /app/build /app/build

EXPOSE 2048

CMD ["serve", "-s", "-l", "2048", "/app/build"]
