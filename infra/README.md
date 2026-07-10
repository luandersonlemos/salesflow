# SalesFlow Infrastructure

Infraestrutura como código (IaC) usando Terraform para provisionar recursos na AWS.

## Recursos provisionados

- **VPC** com subnet pública
- **Security Group** (SSH, HTTP, HTTPS)
- **EC2** Ubuntu 22.04 com Docker pré-instalado
- **RDS PostgreSQL 16**

## Pré-requisitos

- [Terraform](https://terraform.io/) >= 1.5
- [AWS CLI](https://aws.amazon.com/cli/) configurado
- Credenciais AWS com permissões para EC2, RDS, VPC

## Uso

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
# Edite terraform.tfvars com seus valores

terraform init
terraform plan
terraform apply
```

## Deploy da aplicação no EC2

Após o `terraform apply`, acesse o servidor via SSH:

```bash
ssh ubuntu@<app_server_ip>

git clone <seu-repo> salesflow
cd salesflow
docker compose up -d
```

## JFrog Artifactory

Para integrar com JFrog no pipeline CI/CD, configure os secrets no GitHub:

| Secret | Descrição |
|--------|-----------|
| `JFROG_URL` | URL do registry (ex: `meuorg.jfrog.io`) |
| `JFROG_USER` | Usuário JFrog |
| `JFROG_PASSWORD` | Token/API Key JFrog |

Descomente a seção `push-artifacts` em `.github/workflows/ci.yml`.

## Destruir infraestrutura

```bash
terraform destroy
```
