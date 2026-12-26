# REL-20261224-02 — Regras de uso da skill frontend-design

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261224-02` |
| **Data** | 2026-12-24 |
| **Branch** | `development` |
| **Tipo** | chore (configuração do agente) |

## Resumo
Esta release registra a skill de projeto `frontend-design` e define no `GEMINI.md` como ela convive com o design system atual do Quasar.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `.agents/skills/frontend-design/SKILL.md` | Skill de design (adicionada pelo usuário) |
| ➕ Novo | `.agents/skills/frontend-design/LICENSE.md` | Licença (frontmatter ainda cita `LICENSE.txt`) (adicionada pelo usuário) |
| ✏️ Alterado | `GEMINI.md` | Nova seção "Skills do projeto" |

## Regras definidas
- Em telas do dia a dia, o design system atual prevalece. A skill é usada para melhorar hierarquia, copy, estados e acessibilidade.
- Em um redesign completo (pedido explícito), a skill é seguida por inteiro: os tokens são propostos antes e o novo visual é aplicado no sistema todo.
- Copy em pt-BR, com voz ativa e botões que descrevem a ação.

## Validação
- Não se aplica (sem alteração de código).

## Pendências
- Avaliar a criação da skill `novo-modulo-crud` para padronizar as próximas abas da planilha.
