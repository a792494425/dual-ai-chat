FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_TRANSPORT=server-proxy
ENV VITE_API_TRANSPORT=${VITE_API_TRANSPORT}

RUN npm run build

FROM node:22-alpine AS runtime

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY server/aiProxy.mjs server/index.mjs server/staticServing.mjs ./server/

EXPOSE 3000

CMD ["node", "server/index.mjs"]
