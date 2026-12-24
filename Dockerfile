FROM node:22-slim
WORKDIR /app
COPY server/package.json server/package-lock.json server/
RUN npm ci --omit=dev --prefix server
COPY index.html ./
COPY css css
COPY js js
COPY projects projects
COPY workshops workshops
COPY server/server.mjs server/
USER node
EXPOSE 8080
CMD ["node", "server/server.mjs"]
