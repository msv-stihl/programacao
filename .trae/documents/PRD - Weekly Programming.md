## 1. Visão Geral do Produto
Portal interno para visualizar e programar ordens de serviço em um calendário semanal por contrato e equipe, com controle de acesso por perfil e edição controlada de campos operacionais.

## 2. Funcionalidades Centrais

### 2.1 Papéis de Usuário
| Papel | Método de Acesso | Permissões Principais |
|------|-------------------|------------------------|
| Planejador | Login (usuário/senha) | Visualizar; editar campos operacionais; acompanhar horas e status; navegar por semanas |
| Liderança | Login (usuário/senha) | Visualizar; editar campos operacionais; acompanhar horas e status; navegar por semanas |
| Cliente | Login (usuário/senha) | Somente leitura; navegar por semanas; filtros de contrato/equipe |

### 2.2 Módulos de Funcionalidade
1. **Autenticação**: login, logout, redefinição de senha por e-mail, controle de sessão.
2. **Seleção de contexto**: filtros de contrato e equipe (gating do calendário).
3. **Calendário semanal**: navegação por setas (semana anterior/próxima), título com semana e intervalo de datas, renderização por dia.
4. **Lista de OS por dia**: linhas por ordem de serviço com colunas e expansão de descrição.
5. **Indicadores por dia**: horas disponíveis, horas programadas, quantidade programada e executada.
6. **Status e sinalização**: bandeiras por status (50/55/77/99) e marcação “vermelha” para OS que sumirem em uma atualização subsequente.
7. **Edição controlada**: Planejador/Liderança podem editar nomes de executores (2 campos), recursos e observações; Cliente não edita.
8. **Integração de dados**: consumo de dados oriundos de uma API (Google Apps Script) que retorna JSON de ordens de serviço.

### 2.3 Detalhamento de Páginas
| Página | Módulo | Descrição |
|------|--------|-----------|
| /login | Autenticação | Formulário de login; mensagens de erro; link “Esqueci minha senha” |
| /redefinir-senha | Autenticação | Solicitar redefinição (e-mail); fluxo via link com token; definir nova senha |
| / | Aplicação | Layout principal com filtros de contrato/equipe; calendário semanal; tabelas por dia; edição conforme perfil |

## 3. Processo Principal
Fluxo macro:
1. Usuário acessa o portal e realiza login.
2. Seleciona um contrato (Facilities/Utilidades/Limpeza).
3. Seleciona uma equipe conforme contrato; somente então o calendário é exibido.
4. Navega entre semanas; visualiza ordens por dia, indicadores e status.
5. (Planejador/Liderança) Edita campos operacionais e salva; (Cliente) apenas visualiza.
6. Dados são atualizados automaticamente no backend com base em uma fonte periódica; OS que desaparecerem ficam sinalizadas.

```mermaid
flowchart TD
  A["Abrir portal"] --> B["Login"]
  B -->|Sucesso| C["Selecionar contrato"]
  B -->|Falha| B
  C --> D["Selecionar equipe"]
  D --> E["Exibir calendário semanal"]
  E --> F["Navegar semanas"]
  E --> G["Editar campos (se permitido)"]
  G --> H["Salvar edição"]
```

## 4. Design de Interface

### 4.1 Estilo Visual
- Paleta: #FF460A (acento), #111111 (texto/contraste), #EDEDED (fundos), com variações tonais consistentes
- Tipografia: IBM Plex Sans (títulos e corpo)
- Direção: interface utilitária/industrial com densidade controlada, tabelas legíveis e sinalização forte por cor de status
- Componentes: filtros no topo; navegação semanal com setas; cards por dia; tabela compacta com expansão de descrição
- Acessibilidade: contraste adequado; foco visível; cores sempre acompanhadas de rótulo/ícone de status

### 4.2 Visão Geral do Layout
| Página | Módulo | Elementos de UI |
|------|--------|------------------|
| /login | Formulário | Campos usuário/senha; botão entrar; link redefinição; feedback de erro |
| / | Topo | Logo/título; chips/botões de contrato; chips/botões de equipe; seletor semanal com título “SEMANA XX - DD/MM/AAAA À DD/MM/AAAA” |
| / | Calendário | Colunas/áreas por dia; cabeçalho do dia com indicadores; lista de OS em linhas com colunas; botão “+” para expandir descrição |

### 4.3 Regras de Exibição (Gating)
- O calendário só é exibido após:
  - Selecionar contrato (Facilities, Utilidades, Limpeza)
  - Selecionar uma equipe do contrato:
    - Facilities: Civil, Elétrica, Refrigeração, SPCI, Pintura
    - Utilidades: T1, T2, T3
    - Limpeza: Jardinagem, Técnica, T1, T2/T2E, T3/T3E

### 4.4 Tabela de OS (por dia)
Colunas (nomes de coluna podem ser ajustados quando o mapeamento do JSON estiver definido):
- Número OS
- Nome OS
- Descrição (colapsada por padrão; expandir com botão “+”)
- Local
- Status (com bandeira/cor)
- Duração prevista
- Nº executores
- Executor(es) 1 (editável)
- Executor(es) 2 (editável)
- Recursos (editável)
- Observações (editável)

Regras:
- Campos editáveis aceitam múltiplos nomes no formato “NOME1/NOME2”.
- Cálculo de horas programadas por dia: soma de (duração prevista * nº executores) para as OS do dia.
- Indicadores por dia: horas disponíveis da equipe; horas programadas; quantidade programada e executada.
- Status:
  - 50 (Programada): laranja
  - 55 (Em execução): amarelo
  - 77 e 99 (Finalizada): verde
  - “Sumiu após atualização”: vermelho (sem excluir da tela)

### 4.5 Responsividade
- Desktop-first
- Ajustes para telas menores: rolagem horizontal da tabela, cabeçalhos fixos, filtros em linha com quebra controlada
