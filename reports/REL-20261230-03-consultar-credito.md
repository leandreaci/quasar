# REL-20261230-03 — Consultar crédito na LigaMagic

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261230-03` |
| **Data** | 2026-12-30 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
Em Clientes, "Adicionar crédito" vira "Consultar crédito": busca o saldo do cliente na LigaMagic pelo e-mail.

## Arquivos
| Arquivo | Situação |
|---|---|
| `CreditModal.tsx`, `CustomersPage.tsx`, `creditService.ts` | alterado |
| `types/credit.ts` | removido (sem uso) |
| Backend: `LigaCreditService`, `LigaCreditTest` | novo |
| Backend: `CustomerController`, `routes/api.php`, `config/services.php`, `.env.example`, `README.md` | alterado |

## Regras
- O Quasar chama `GET {CREDIT_API_URL}/credits?email=` com a chave `CREDIT_API_KEY`, sempre pelo backend.
- Sem e-mail cadastrado, o botão fica desabilitado, com um tooltip que explica o motivo.
- A consulta leva cerca de 15 s: a tela mostra os segundos e avisa se passar de 25 s. Limite de 50 s.
- A consulta não grava nada e não vale como pagamento nas comandas.
- Crédito já registrado no Quasar continua valendo nas comandas e só pode ser retirado.

## Validação
Lint, tsc e build sem erros; 99 testes no backend; telas conferidas no navegador com um serviço simulado.

## Pendências
- Testar com o serviço real.
- Em produção, o serviço precisa de um endereço que o backend alcance.
