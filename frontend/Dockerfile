# ---- Build stage: compile the Vite SPA ----
FROM node:22-alpine AS build

WORKDIR /app

# Install deps (react/react-dom come in via the lockfile as peer deps)
COPY package*.json ./
RUN npm ci

# Build the production bundle into /app/dist
COPY . .
RUN npm run build

# ---- Serve stage: static files via nginx ----
FROM nginx:alpine

# SPA routing + /api proxy to the backend container
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Ship the built assets
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
