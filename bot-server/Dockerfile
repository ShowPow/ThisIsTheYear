FROM node:20-alpine

WORKDIR /app

COPY package.json tsconfig.json ./
RUN npm install

COPY src ./src
RUN npm run build

ENV PORT=7001
EXPOSE 7001

CMD ["node", "dist/index.js"]
