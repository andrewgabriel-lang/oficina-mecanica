# Oficina Mecânica
FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes
- Andrew Gabriel Dariva Silva – @andrewgabriel-lang

## Tema, entidades e funcionalidades

Sistema para uma oficina mecânica controlar ordens de serviço e mecânicos.

| Entidade | Campos (além do `id`) |
|---|---|
| Ordem de serviço (principal) | cliente_nome, veiculo, placa (texto), descricao (texto), valor (número), data_entrada (data), concluida (booleano), cep, endereco, mecanico_id (chave estrangeira) |
| Mecânico (secundária) | nome, especialidade, telefone, ativo |

Funcionalidades:
- Login com JWT, logout e sessão mantida após F5
- Telas protegidas com `router.beforeEach`
- CRUD das duas entidades, com confirmação antes de excluir
- Filtros por cliente, placa, mecânico e situação (enviados à API)
- Validação no front-end e no back-end
- Consulta de endereço pelo CEP na API pública [ViaCEP](https://viacep.com.br)

Tecnologias: Vue 3, Vite, Vue Router, Pinia, Vuetify, Node.js, Express, MySQL (`mysql2`), JWT e bcrypt.

## Autenticação

Opção A (JWT próprio). A senha é gravada no MySQL como hash bcrypt e o token expira em 1 hora.

Usuário de teste (fictício), criado automaticamente pelo `backend/schema.sql`:

- E-mail: `admin@oficina.com`
- Senha: `oficina123`

## Como executar

Pré-requisitos: Node.js 18 ou superior e MySQL 8.

### 1. Banco

```
mysql --default-character-set=utf8mb4 -u USUARIO -p < backend/schema.sql
```

No PowerShell do Windows o `<` não funciona. Use:

```
mysql --default-character-set=utf8mb4 -u USUARIO -p -e "source backend/schema.sql"
```

Também é possível abrir o `backend/schema.sql` no MySQL Workbench e executar.
Atenção: o script apaga e recria as tabelas.

### 2. Back-end

```
cd backend
cp .env.example .env
```

Abra o `.env` e preencha `DB_USER` e `DB_PASSWORD` com os dados do seu MySQL. Depois:

```
npm install
npm run dev
```

A API fica em http://localhost:3000.

### 3. Front-end (em outro terminal, a partir da raiz)

```
cd frontend
cp .env.example .env
npm install
npm run dev
```

Acesse http://localhost:5173.

## Rotas da API

| Método | Caminho | Filtros (query string) | Exige token |
|---|---|---|---|
| POST | `/login` | – | Não |
| GET | `/ordens` | `cliente`, `placa`, `mecanicoId`, `concluida` (true/false) | Sim |
| GET | `/ordens/:id` | – | Sim |
| POST | `/ordens` | – | Sim |
| PUT | `/ordens/:id` | – | Sim |
| DELETE | `/ordens/:id` | – | Sim |
| GET | `/mecanicos` | – | Sim |
| GET | `/mecanicos/:id` | – | Sim |
| POST | `/mecanicos` | – | Sim |
| PUT | `/mecanicos/:id` | – | Sim |
| DELETE | `/mecanicos/:id` | – | Sim |

Exemplo: `GET /ordens?cliente=ana&concluida=false`

Rotas protegidas recebem o cabeçalho `Authorization: Bearer <token>`.

Respostas: `200`, `201`, `400` (dados inválidos), `401` (sem token válido), `404` (não encontrado), `409` (mecânico com ordens de serviço não pode ser excluído) e `500`.
