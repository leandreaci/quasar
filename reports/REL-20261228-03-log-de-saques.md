# REL-20261228-03 — Log das execuções da importação de saques

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-03` |
| **Data** | 2026-12-28 |
| **Projeto** | Backend (Laravel). O front não muda. |
| **Tipo** | feat |

## Resumo
Cada execução do `imap:import-withdrawals` é registrada em `storage/logs/withdrawals-AAAA-MM-DD.log`, por 30 dias.

## Regras
- Registra início, cada saque tratado, resumo com contagem e duração, e falhas. O código `run` identifica a execução.
- Saques já importados entram só na contagem.
- Não registra chave PIX, nome nem e-mail.
- Falhas também vão para o log geral da aplicação.

## Pendências
- Em disco temporário (Laravel Cloud), os arquivos podem se perder a cada publicação. Se o histórico precisar durar, gravar em tabela.
