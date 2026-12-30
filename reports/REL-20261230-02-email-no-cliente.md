# REL-20261230-02 — E-mail obrigatório no cadastro de clientes

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261230-02` |
| **Data** | 2026-12-30 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
O cliente ganha o campo `email`, obrigatório ao cadastrar e ao editar. Ele aparece na lista e entra na busca.

## Arquivos
| Arquivo | Situação |
|---|---|
| `CustomersPage.tsx`, `customerSchema.ts`, `types/customer.ts` | alterado |
| Backend: migration `2026_12_30_110000_add_email_to_customers_table` | novo |
| Backend: `Customer`, `CustomerRequest`, `Customers`, `StoreOperationsTest` | alterado |

## Regras
- A coluna aceita nulo por causa dos clientes já cadastrados, que aparecem como "Sem e-mail" até serem editados.
- Dois clientes podem ter o mesmo e-mail.

## Validação
Lint, tsc e build sem erros; 86 testes no backend; cadastro e edição conferidos no navegador.

## Pendências
- Publicar backend, migration e front juntos: o front antigo não envia o e-mail e deixa de salvar clientes.
