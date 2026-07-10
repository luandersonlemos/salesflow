# SalesFlow

Plataforma SaaS B2B de gestão de vendas — pedidos, estoque, clientes e relatórios com arquitetura full-stack e pipeline DevOps completo.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Frontend | Vue.js 3 · TypeScript · Pinia · Vue Router · Tailwind CSS |
| Backend | Node.js · Fastify · TypeScript · Prisma · PostgreSQL |
| Serviços | Python · FastAPI · reportlab |
| DevOps | Docker · GitHub Actions · Terraform · JFrog Artifactory |
| Deploy | Linux (Ubuntu) |

## Funcionalidades

- Login JWT com roles (admin/user)
- Dashboard com métricas em tempo real
- CRUD de produtos, clientes e pedidos
- Criação de pedidos com múltiplos itens
- Atualização de status de pedidos
- Busca e paginação em todas as listagens
- Relatório PDF de vendas (Python + reportlab)
- Previsão de demanda (Python + FastAPI)
- Notificações toast de feedback
- CI/CD pipeline completo
- Infraestrutura como código (Terraform)

## Arquitetura

```
frontend/          → Vue.js 3 SPA (porta 5173 dev / 80 prod)
backend/           → API REST Node.js (porta 3000)
python-services/   → Relatórios PDF + previsão de demanda (porta 8000)
infra/terraform/   → IaC (VPC, EC2, RDS)
.github/workflows/ → CI/CD pipeline
scripts/           → Deploy automatizado para Linux
```

## Quick Start (Desenvolvimento)

```bash
docker compose up --build
```

Acesse:
- **Frontend:** http://localhost:5173
- **API:** http://localhost:3000/health
- **Python:** http://localhost:8000/docs

**Login demo:** `admin@salesflow.dev` / `admin123`

## Produção (Linux)

```bash
cp .env.prod.example .env.prod
# Edite .env.prod com senhas reais

docker compose -f docker-compose.prod.yml up -d --build
# ou
chmod +x scripts/deploy.sh && ./scripts/deploy.sh
```

Acesse: http://seu-servidor (porta 80)

## Publicar no GitHub

```bash
git init
git add .
git commit -m "feat: SalesFlow — plataforma SaaS full-stack"
git remote add origin https://github.com/SEU_USUARIO/salesflow.git
git push -u origin main
```

O pipeline CI/CD em `.github/workflows/ci.yml` roda automaticamente a cada push.

## Infraestrutura (Terraform + AWS)

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform plan
terraform apply
```

Depois, no EC2:
```bash
git clone <repo> && cd salesflow
./scripts/deploy.sh
```

## Configurar JFrog (opcional)

Adicione secrets no GitHub:
- `JFROG_URL`, `JFROG_USER`, `JFROG_PASSWORD`

Descomente a seção `push-artifacts` em `.github/workflows/ci.yml`.

## LinkedIn — texto para Projects

> **SalesFlow — Plataforma SaaS de Gestão de Vendas B2B**
>
> Plataforma full-stack para gestão de pedidos, estoque, clientes e relatórios analíticos com microserviço Python.
>
> **Stack:** Vue.js 3 · Node.js · TypeScript · Python · FastAPI · PostgreSQL · Docker · GitHub Actions · Terraform · Linux
>
> **Destaques:**
> - Monorepo com 3 serviços (Vue SPA, Node API, Python microservice)
> - Relatórios PDF e previsão de demanda integrados no dashboard
> - Pipeline CI/CD com lint, test, build e deploy
> - IaC com Terraform (VPC, EC2, RDS)
> - Deploy containerizado em Linux

## Licença

MIT
