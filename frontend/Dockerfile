# Estágio de compilação da aplicação React + TypeScript
FROM node:22-alpine AS build
WORKDIR /app

ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Estágio de runtime com Nginx para SPA + proxy interno para a API
FROM nginx:1.30-alpine AS runtime

RUN apk upgrade --no-cache

LABEL org.opencontainers.image.source="https://github.com/Yup-Achei/YupAchei" \
      org.opencontainers.image.description="YupAchei Frontend SPA (React + Vite + Nginx)"

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
