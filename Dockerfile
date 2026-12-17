# Imagem única para hospedagem (Render e afins): roda os testes e o cálculo no build,
# monta o PWA e serve tudo com nginx sem root, na porta da variável PORT (padrão 8080).
# O docker-compose local continua com dois serviços (Dockerfile.calculo e app/Dockerfile).

FROM python:3.12-slim AS calculo
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN pip install --no-cache-dir numpy==2.2.6 requests==2.32.4
WORKDIR /calc
COPY ranking_mandatos.py test_ranking.py cache_referencia.json ./
RUN python -m unittest -q test_ranking.py && python ranking_mandatos.py --offline

FROM node:22-alpine AS montagem
WORKDIR /app
COPY app/package.json app/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY app/ ./
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
ENV PORT=8080
# a porta vem da variável PORT na partida (o Render define a sua); envsubst só troca variáveis definidas
COPY app/nginx.conf /etc/nginx/templates/default.conf.template
USER root
RUN sed -i 's/listen 8080;/listen ${PORT};/' /etc/nginx/templates/default.conf.template
USER nginx
COPY --from=montagem /app/dist /usr/share/nginx/html
COPY --from=calculo /calc/saida /srv/saida
COPY --from=calculo /calc/ranking_mandatos.py /srv/codigo/ranking_mandatos.py
EXPOSE 8080
