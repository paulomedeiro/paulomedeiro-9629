# #eucansei — Plataforma de Manifestações Cidadãs

> **"Eu Cansei"** — um canal anônimo para o povo brasileiro expressar o que mais incomoda no país, com IA moderando e um painel público mostrando o pulso da nação em tempo real.

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + Vite 7 + Tailwind CSS |
| Backend | Hono (Bun runtime) |
| Banco de dados | SQLite via Drizzle ORM |
| Auth | Better Auth (email/senha) |
| IA | OpenAI GPT-4o-mini (com fallback regex local) |
| Mapas | react-simple-maps |
| Nuvem de palavras | react-d3-cloud |

---

## Funcionalidades

### Público
- **Formulário de manifestação** — anônimo, seleção de categoria, estado e texto livre
- **Mural ao vivo** — feed em tempo real das manifestações aprovadas
- **Mapa do Brasil** — calor por estado (quantas manifestações por UF)
- **Nuvem de palavras** — termos mais recorrentes
- **Painel de estatísticas** — total, por categoria, trending

### Admin (`/admin`)
- Login com email/senha
- Fila de moderação — aprovar / rejeitar manifestações pendentes
- Resumo gerado por IA para cada item
- Filtros por categoria e status

---

## Configuração Local

### 1. Instalar dependências
```bash
bun install
```

### 2. Variáveis de ambiente
Crie `.env` na raiz do projeto:
```env
DATABASE_URL=./eucansei.db
BETTER_AUTH_SECRET=eucansei-dev-secret-change-in-prod
OPENAI_API_KEY=sk-...          # opcional — sem chave usa fallback local
```

### 3. Criar banco e schema
```bash
cd packages/web
bun --env-file=../../.env run db:push
```

### 4. Seed (categorias + dados demo)
```bash
# Categorias
bun --env-file=../../.env run db:seed

# Dados demo (15 manifestações aprovadas)
bun --env-file=../../.env run src/api/demo-seed.ts
```

### 5. Criar usuário admin
```bash
curl -X POST http://localhost:4200/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@eucansei.com.br","password":"Admin@123456","name":"Admin"}'
```

### 6. Rodar em dev
```bash
bun run dev
# → http://localhost:4200
```

---

## API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/manifestations` | Enviar nova manifestação |
| `GET` | `/api/manifestations/feed` | Feed público paginado |
| `GET` | `/api/stats` | Totais e ranking por categoria |
| `GET` | `/api/stats/map` | Contagem por estado (UF) |
| `GET` | `/api/stats/wordcloud` | Top palavras |
| `GET` | `/api/auth/sign-in/email` | Login admin |
| `GET` | `/api/manifestations/admin/queue` | Fila de moderação (auth) |
| `PATCH` | `/api/manifestations/admin/:id` | Aprovar/rejeitar (auth) |

---

## Pipeline de IA

1. Usuário envia manifestação
2. Se `OPENAI_API_KEY` configurada:
   - GPT-4o-mini analisa o texto
   - Gera `aiSummary` em 1 linha
   - Se conteúdo válido → `status: "approved"` automático
   - Se ofensivo/irrelevante → `status: "rejected"`
3. Sem chave de API:
   - Análise regex local (palavrões, padrões ofensivos)
   - Conteúdo suspeito → `status: "review"` (fila manual)
   - Conteúdo ok → `status: "review"` (aguarda moderação humana)

---

## Build de Produção

```bash
bun run build
# Saída: packages/web/dist/
```

---

## Credenciais Demo

| Campo | Valor |
|-------|-------|
| Admin email | `admin@eucansei.com.br` |
| Admin senha | `Admin@123456` |

> Mude em produção.
