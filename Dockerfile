# Cálculo: roda os testes e gera saida/ (dados.json, CSVs e relatório). Roda uma vez e termina.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN pip install --no-cache-dir numpy==2.2.6 requests==2.32.4 \
 && useradd --create-home --uid 1000 app

WORKDIR /app
COPY --chown=app:app ranking_mandatos.py test_ranking.py cache_referencia.json entrypoint.sh ./
RUN chmod +x entrypoint.sh && chown app:app /app

USER app
ENTRYPOINT ["./entrypoint.sh"]
