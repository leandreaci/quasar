# REL-20261226-05 — Cadastro de clientes

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-05` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | feat |

## Resumo
Novo módulo de clientes na rota `/clientes`, com nome, telefone e endereço.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/pages/Customers/CustomersPage.tsx` | Lista, busca e cadastro/edição em popup |
| ➕ Novo | `src/services/customerService.ts` | Serviço mock (CRUD) |
| ➕ Novo | `src/types/customer.ts`, `src/schemas/customerSchema.ts` | Tipo e validação |
| ✏️ Alterado | `src/utils/format.ts` | `onlyDigits` e `formatPhone` |
| ✏️ Alterado | `src/routes.ts`, `src/components/AdminLayout.tsx` | Rota criada e menu "Clientes" ativado |

## Regras de negócio
- Nome (mínimo de 3 caracteres) e telefone com DDD são obrigatórios. Endereço é opcional.
- O telefone é salvo só com dígitos (10 ou 11) e exibido com máscara.
- A busca aceita nome, telefone ou endereço e ignora acentos.

## Mock / Backend
- Chave no localStorage: `quasar_mock_customers`. Os dados ficam só no navegador em que foram cadastrados.
- **Migração:** trocar o corpo dos métodos do `customerService` por chamadas à API. As assinaturas não mudam.

## Validação
- `eslint`, `tsc` e build: sem erros.
- Fluxos de cadastro, busca, edição e exclusão no navegador, de 320px a 1920px.

## Pendências
- Endpoint de clientes no backend.
