# Estágio de compilação da aplicação React + TypeScript
FROM node:22-alpine AS build
WORKDIR /app

ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Estágio de runtime com Nginx não-root para SPA + proxy interno para a API
FROM nginxinc/nginx-unprivileged:1.30-alpine AS runtime

USER root
RUN apk upgrade --no-cache
USER 101

LABEL org.opencontainers.image.source="https://github.com/Yup-Achei/YupAchei" \
      org.opencontainers.image.description="YupAchei Frontend SPA (React + Vite + Nginx unprivileged)"

COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=101:101 --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
