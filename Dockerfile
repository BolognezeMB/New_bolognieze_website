FROM oven/bun:1-alpine

WORKDIR /app
RUN chown -R bun:bun /app

USER bun

COPY --chown=bun:bun package.json bun.lock* bun.lockb* ./
RUN bun install --production

COPY --chown=bun:bun . ./

EXPOSE 3000

CMD ["bun", "run", "server.js"]