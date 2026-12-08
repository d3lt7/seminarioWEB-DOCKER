FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server.js ./
COPY lib ./lib
COPY public ./public
COPY api/build.js ./api/build.js

RUN mkdir -p /opt/docker-lab && printf 'docker-lab-oci-v1\n' > /opt/docker-lab/image-build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000
USER node

CMD ["node", "server.js"]