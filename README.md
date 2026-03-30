# 🚀 EduPresence Backend (TypeScript + Node.js + Docker + Prisma)

Backend do sistema de controle de presença acadêmica **EduPresence**, desenvolvido com:

- **Node.js + Express**
- **TypeScript**
- **Prisma ORM**
- **PostgreSQL**
- **Docker e Docker Compose**
- **JWT para autenticação**
- **Jest + Supertest para testes**

Esta API fornece toda a infraestrutura backend do sistema **EduPresence**, incluindo autenticação, gerenciamento acadêmico, controle de presença e geração de relatórios.

---

# 📁 Estrutura do Projeto

```
edupresence-backend-ts/
├── prisma/
│   └── schema.prisma
│
├── src/
│   ├── middlewares/
│   │   ├── authMiddleware.ts
│   │   └── roleMiddleware.ts
│   │
│   ├── modules/
│   │   ├── attendances/
│   │   ├── auth/
│   │   ├── classes/
│   │   ├── classSubjects/
│   │   ├── courses/
│   │   ├── enrollments/
│   │   ├── lessons/
│   │   ├── reports/
│   │   ├── studentDevices/
│   │   ├── students/
│   │   ├── subjects/
│   │   ├── teachers/
│   │   └── users/
│   │
│   ├── prisma/
│   ├── routes/
│   │   └── index.ts
│   │
│   ├── test/
│   └── server.ts
│
├── .env
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── jest.config.js
├── package.json
├── tsconfig.json
└── README.md
```

---

# ⚙️ Pré‑requisitos

Instale em sua máquina:

- **Node.js 24.x**
- **npm**
- **Docker Desktop**
- **Git**
- **VS Code** (opcional)

---

# 🔧 Configuração Inicial

## 1️⃣ Clonar o repositório

```bash
git clone <url-do-repositorio>
cd edupresence-backend-ts
```

---

## 2️⃣ Instalar dependências

```bash
npm install
```

---

## 3️⃣ Criar o arquivo `.env`

```bash
cp .env.example .env
```

Exemplo de `.env`:

```env
PORT=3000
DATABASE_URL="postgresql://user:password@db:5432/edupresence?schema=public"
JWT_SECRET="your_secret_here"
JWT_EXPIRES_IN="1d"
```

Descrição:

| Variável       | Descrição                       |
| -------------- | ------------------------------- |
| PORT           | Porta da API                    |
| DATABASE_URL   | String de conexão PostgreSQL    |
| JWT_SECRET     | Chave usada para assinar tokens |
| JWT_EXPIRES_IN | Tempo de expiração do token     |

---

# 🐳 Executando com Docker

O projeto possui dois containers:

- **PostgreSQL**
- **API Node.js**

Definidos em:

```
docker-compose.yml
```

---

## 4️⃣ Subir apenas o banco

```bash
docker compose up -d db
```

Verifique:

```bash
docker ps
```

O banco ficará disponível em:

```
localhost:5432
```

---

# 🛠 Rodando Migrations do Prisma

Como o banco roda no Docker e o Prisma roda localmente, execute:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/edupresence?schema=public" npx prisma migrate dev --name init_schema
```

Isso cria as tabelas no banco.

---

# 🚀 Subindo a API

Agora inicie a API:

```bash
docker compose up --build
```

A API estará disponível em:

```
http://localhost:3000
```

---

# 🧪 Testando a API

## Endpoint raiz

```
GET /
```

Resposta:

```
Hello, EduPresence API with TypeScript!
```

---

# 📦 Scripts disponíveis

| Comando                 | Função                              |
| ----------------------- | ----------------------------------- |
| npm run dev             | Executa API em modo desenvolvimento |
| npm run build           | Compila TypeScript                  |
| npm start               | Executa código compilado            |
| npm run prisma:generate | Gera Prisma Client                  |
| npm run prisma:migrate  | Executa migrations                  |
| npm test                | Executa testes                      |
| npm run test:watch      | Testes em modo watch                |
| npm run test:cov        | Cobertura de testes                 |

---

# 🔐 Autenticação

A API utiliza **JWT (Bearer Token)**.

Login:

```
POST /api/auth/login
```

Após login, inclua no header:

```
Authorization: Bearer <token>
```

---

# 👥 Perfis de usuário

A aplicação utiliza três perfis:

- **ADMIN**
- **TEACHER**
- **STUDENT**

O controle de acesso é feito via:

- `authMiddleware`
- `requireRole`

---

# 📚 Principais Módulos da API

### Auth

```
POST /api/auth/login
```

### Users

```
GET /api/users
POST /api/users
PUT /api/users/:id
DELETE /api/users/:id
```

### Courses

```
GET /api/courses
POST /api/courses
PUT /api/courses/:id
DELETE /api/courses/:id
```

### Students

```
GET /api/students
POST /api/students
PUT /api/students/:id
DELETE /api/students/:id
```

### Teachers

```
GET /api/teachers
POST /api/teachers
PUT /api/teachers/:id
DELETE /api/teachers/:id
```

### Lessons

```
GET /api/lessons
POST /api/lessons
PUT /api/lessons/:id
DELETE /api/lessons/:id
```

### Attendances

```
GET /api/attendances
POST /api/attendances
PUT /api/attendances/:id
DELETE /api/attendances/:id
```

### Reports

```
GET /api/reports/...
```

---

# 🧪 Testes

Executar testes:

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

Cobertura:

```bash
npm run test:cov
```

---

# 🧱 Tecnologias Utilizadas

- Node.js 24
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Docker
- JWT
- Jest
- Supertest

---

# 📝 Notas Importantes

- O Prisma pode mostrar avisos no VSCode sobre `env()` — isso é normal.
- O banco roda em container Docker.
- Migrations devem usar `localhost` ao rodar fora do container.
- O Dockerfile utiliza **Node 24**.
