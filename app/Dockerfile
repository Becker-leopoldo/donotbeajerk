# Monta o PWA (Vue + Vite) e o serve com nginx sem root.
FROM node:22-alpine AS montagem
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=montagem /app/dist /usr/share/nginx/html
EXPOSE 8080
