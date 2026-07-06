# PizzaCraft backend — Express + Socket.IO API
FROM node:22-alpine

# App lives here
WORKDIR /app

# Install dependencies first (better layer caching).
# --omit=dev skips nodemon; the container runs `node server.js`.
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the rest of the source
COPY . .

# Don't run as root
USER node

EXPOSE 5000

CMD ["node", "server.js"]
