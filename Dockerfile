FROM node:22-alpine

WORKDIR /app

COPY package.json eshobe.theme.json server.mjs index.html style.css script.js ./
COPY assets ./assets

ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.mjs"]
