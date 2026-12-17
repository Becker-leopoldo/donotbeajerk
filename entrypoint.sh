#!/bin/sh
# Roda os testes e recalcula tudo em saida/. Termina ao acabar; quem serve a tela é o serviço "web".
# MODO=offline (padrão) usa o cache_referencia.json; MODO=online baixa das APIs oficiais.
set -e

python -m unittest -q test_ranking.py

if [ "${MODO:-offline}" = "online" ]; then
  python ranking_mandatos.py
else
  python ranking_mandatos.py --offline
fi
