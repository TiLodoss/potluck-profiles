# syntax=docker/dockerfile:1

FROM node:24-slim
RUN mkdir /app && chown node:node /app
WORKDIR /app
USER node
COPY --chown=node:node package.json yarn.lock ./
RUN yarn install --frozen-lockfile && yarn cache clean
COPY --chown=node:node . .
RUN yarn build
EXPOSE 5173
CMD ["node", "server/index.ts"]
