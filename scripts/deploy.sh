#!/bin/bash
set -euo pipefail

echo "=== SalesFlow Deploy Script (Linux) ==="

if ! command -v docker &> /dev/null; then
    echo "Docker não encontrado. Instalando..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker "$USER"
fi

if [ ! -f .env.prod ]; then
    echo "Criando .env.prod a partir do exemplo..."
    cp .env.prod.example .env.prod
    echo "⚠️  Edite .env.prod com senhas reais antes de usar em produção!"
fi

export $(grep -v '^#' .env.prod | xargs)

echo "Building and starting production containers..."
docker compose -f docker-compose.prod.yml up -d --build

echo ""
echo "=== Deploy concluído ==="
echo "Acesse: http://$(hostname -I | awk '{print $1}')"
echo "Login: admin@salesflow.dev / admin123"
