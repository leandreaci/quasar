# REL-20261230-04 — Saldo da LigaMagic salvo no cliente

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261230-04` |
| **Data** | 2026-12-30 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
O saldo consultado na LigaMagic fica salvo no cliente, com data e hora. A lista mostra o campo "Saldo na Liga", e a consulta só roda em "Consultar saldo" ou "Atualizar saldo".

## Arquivos
| Arquivo | Situação |
|---|---|
| `CreditModal.tsx`, `CustomersPage.tsx`, `customerService.ts`, `creditService.ts`, `types/customer.ts`, `utils/format.ts` | alterado |
| Backend: migration `2026_12_30_120000_add_liga_credit_to_customers_table` | novo |
| Backend: `LigaCreditService`, `CustomerController`, `Customers`, `Customer`, `routes/api.php`, `LigaCreditTest` | alterado |

## Regras
- A rota passa de `GET` para `POST /customer/{id}/liga-credit`, porque agora grava.
- Se a atualização falhar, o saldo anterior e a data dele são mantidos.
- Trocar o e-mail do cliente apaga o saldo guardado.
- O saldo é informativo: não paga comandas.

## Validação
Lint, tsc e build sem erros; testes do backend passando; fluxo conferido no navegador com um serviço simulado.

## Pendências
- Rodar a migration em produção antes de publicar o backend.
