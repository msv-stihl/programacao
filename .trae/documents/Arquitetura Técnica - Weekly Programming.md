## 1. Desenho de Arquitetura

```mermaid
flowchart LR
  U["Usuário (Navegador)"] --> FE["Frontend (React SPA)"]
  FE --> BE["Backend (API + Autenticação)"]
  BE --> DB["Banco (SQLite)"]
  BE --> GAS["Fonte de Dados (Google Apps Script)"]
  GAS --> P4["API Prisma4 (origem)"]
  BE --> MAIL["Serviço SMTP (envio de e-mail)"]
```

Responsabilidades:
- Frontend: UI em PT-BR, filtros de contrato/equipe, calendário semanal, edição conforme permissões.
- Backend: login/sessão, autorização por perfil, armazenamento de edições, cache e normalização das OS, detecção de “sumiu após atualização”.
- Google Apps Script: endpoint simples que expõe JSON de OS (atualizado ~30 min) a partir do Prisma4.
- Banco: usuários (hash de senha), tokens de redefinição, edições (campos operacionais), snapshots de OS para comparação.

## 2. Descrição de Tecnologias
- Frontend: React@18 + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Banco de dados: SQLite (arquivo local) para autenticação, edições e snapshots
- Autenticação: sessão baseada em cookie (httpOnly) com tokens no backend
- E-mail: SMTP (credenciais via variáveis de ambiente) para redefinição de senha
- Integração dados: consumo HTTP do endpoint do Google Apps Script

## 3. Definição de Rotas (Frontend)
| Rota | Finalidade |
|------|------------|
| /login | Login |
| /redefinir-senha | Solicitação e definição de nova senha via token |
| / | Aplicação (filtros + calendário) |

## 4. Definição de APIs (Backend)

### 4.1 Autenticação
| Método | Rota | Propósito |
|-------|------|-----------|
| POST | /api/auth/login | Autenticar usuário |
| POST | /api/auth/logout | Encerrar sessão |
| POST | /api/auth/solicitar-redefinicao | Gerar token e enviar link ao e-mail do usuário |
| POST | /api/auth/redefinir-senha | Validar token e atualizar senha |
| GET | /api/auth/me | Dados do usuário logado e perfil |

Tipos (referência):
- UserRole = "PLANEJADOR" \| "LIDERANCA" \| "CLIENTE"

### 4.2 Ordens de Serviço / Calendário
| Método | Rota | Propósito |
|-------|------|-----------|
| GET | /api/work-orders/semana?inicio=YYYY-MM-DD&contrato=...&equipe=... | Retorna OS normalizadas para a semana + indicadores por dia |
| PATCH | /api/work-orders/:id/edicao | Salvar/atualizar edição (somente Planejador/Liderança) |

Comportamento:
- O backend consolida:
  - Dados “brutos” vindos do GAS
  - Edições locais (executores, recursos, observações)
  - Sinalização “sumiu após atualização” (mantém em vermelho)
- O frontend nunca “apaga” linha por conta própria; ele renderiza conforme o backend indicar.

## 5. Diagrama de Arquitetura do Servidor

```mermaid
flowchart TD
  R["Router (Express)"] --> C["Controllers"]
  C --> S["Services"]
  S --> REPO["Repositories"]
  REPO --> DB["SQLite"]
  S --> GAS["GAS Client"]
  S --> MAIL["Mail Client"]
```

## 6. Modelo de Dados

### 6.1 Definição (ER)
```mermaid
erDiagram
  USER ||--o{ PASSWORD_RESET_TOKEN : has
  WORK_ORDER ||--o{ WORK_ORDER_EDIT : has
  WORK_ORDER ||--o{ WORK_ORDER_SNAPSHOT : has

  USER {
    string id
    string username
    string email
    string role
    string passwordHash
    datetime createdAt
    datetime updatedAt
  }

  PASSWORD_RESET_TOKEN {
    string id
    string userId
    string tokenHash
    datetime expiresAt
    datetime usedAt
    datetime createdAt
  }

  WORK_ORDER {
    string id
    string externalKey
    string contrato
    string equipe
    date dataPlanejada
    string numero
    string nome
    string descricao
    string local
    int status
    float duracaoPrevistaHoras
    int numeroExecutores
    bool sumiu
    datetime updatedAt
  }

  WORK_ORDER_EDIT {
    string id
    string workOrderId
    string executores1
    string executores2
    string recursos
    string observacoes
    string updatedByUserId
    datetime updatedAt
  }

  WORK_ORDER_SNAPSHOT {
    string id
    string workOrderId
    datetime seenAt
  }
```

### 6.2 DDL (alto nível)
- Índices recomendados:
  - USER(username) único
  - PASSWORD_RESET_TOKEN(tokenHash) único e expirável
  - WORK_ORDER(externalKey, dataPlanejada) para correlação com fonte
  - WORK_ORDER_EDIT(workOrderId) único

## 7. Estratégia de Atualização (~30 min)
- Fonte: endpoint GAS retorna o JSON completo (ou por janela de tempo).
- Backend executa um “poll” periódico:
  - Upsert das OS atuais
  - Marca como sumiu = true as OS que estavam presentes e não vieram na nova carga (na mesma janela/contrato/equipe)
  - Mantém histórico mínimo via snapshots para evitar oscilações e permitir auditoria básica

## 8. Segurança e Conformidade
- Senhas sempre armazenadas como hash forte (nunca texto puro).
- Cookies de sessão httpOnly e SameSite.
- Controle de acesso por rota:
  - Cliente: somente GET
  - Planejador/Liderança: GET e PATCH nas edições
- Logs sem dados sensíveis (senha/token).
