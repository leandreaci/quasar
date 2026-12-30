# REL-20261230-01 — liga_id no cadastro de clientes

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261230-01` |
| **Data** | 2026-12-30 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
O cliente ganha o campo opcional `liga_id`, referência para integrações futuras. Na tela, a label é "Nick na Liga".

## Arquivos
| Arquivo | Situação |
|---|---|
| `CustomersPage.tsx`, `customerSchema.ts`, `types/customer.ts` | alterado |
| Backend: migration `2026_12_30_100000_add_liga_id_to_customers_table` | novo |
| Backend: `Customer`, `CustomerRequest`, `Customers`, `CustomerController`, `StoreOperationsTest` | alterado |

## Regras
- `liga_id` no banco e `ligaId` na API; texto de até 100 caracteres.
- Dois clientes ativos não podem ter o mesmo valor (409). Vazio pode se repetir, e um cliente excluído libera o valor.
- O popup de cliente passa a mostrar o motivo quando a API recusa o cadastro.

## Validação
Lint, tsc e build sem erros; 84 testes no backend; cadastro, repetição e edição conferidos no navegador.

## Pendências
- Rodar a migration em produção antes de publicar o front.
