# Estágio de compilação da aplicação React + TypeScript
FROM node:22-alpine AS build
WORKDIR /app

ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Estágio de runtime com Nginx oficial atualizado rodando como usuário não-root (nginx)
FROM nginx:1.30-alpine AS runtime

RUN apk upgrade --no-cache \
 && sed -i 's|/run/nginx.pid|/tmp/nginx.pid|g; s|/var/run/nginx.pid|/tmp/nginx.pid|g; /^user  nginx;/d' /etc/nginx/nginx.conf \
 && mkdir -p /var/cache/nginx /var/log/nginx /tmp \
 && chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d /tmp \
 && ln -sf /dev/stdout /var/log/nginx/access.log \
 && ln -sf /dev/stderr /var/log/nginx/error.log

LABEL org.opencontainers.image.source="https://github.com/Yup-Achei/YupAchei" \
      org.opencontainers.image.description="YupAchei Frontend SPA (React + Vite + Nginx non-root)"

COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx --from=build /app/dist /usr/share/nginx/html

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
