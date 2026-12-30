# Contexto do Quasar

Ponto de partida para quem for continuar o projeto, pessoa ou IA. Atualizado em 2026-12-28.

O Quasar é o sistema interno da Void Store, uma loja de cards (TCG). É usado no balcão, durante o atendimento, em celular, tablet e desktop.

## Onde está cada coisa

| Parte | Repositório | Branch | Tecnologia |
|---|---|---|---|
| Front | este | `development` | React 19, React Router v7, TypeScript, Tailwind v4 |
| Backend | `quasar-backend` | `main` | Laravel 13, MySQL 8, Sanctum, Pest |

| Documento | Para que serve |
|---|---|
| `PRODUCT.md` | Público, propósito e princípios do produto |
| `DESIGN.md` | Regras visuais |
| `reports/` | Histórico: um relatório por alteração |
| `README.md` do backend | Instalação, comandos, rotas e convenções da API |

## Módulos

| Módulo | Rota no front | Situação |
|---|---|---|
| Início | `/` | Na API |
| Financeiro e categorias | `/finance`, `/finance/categories` | Na API |
| Estoque da conveniência | `/estoque` | Na API |
| Comandas | `/comandas` | Na API |
| Clientes e crédito da loja | `/clientes` | Na API |
| Tarefas (kanban) | `/tarefas` | Na API |
| Usuários | `/usuarios` | Na API, com o problema descrito abaixo |
| Relatórios: lista | `/relatorios` | Só navegação |
| Relatórios: fluxo de caixa | `/relatorios/fluxo-de-caixa` | Na API |
| Relatórios: comandas por dia | `/relatorios/comandas` | Na API |
| Relatórios: projeções e ideias | `/relatorios/projecoes` | Na API |
| Relatórios: estoque baixo | `/relatorios/estoque-baixo` | Na API |
| Torneios | `/torneios` | **Não funciona com a API atual.** Só com `VITE_API_URL` apontando para o json-server (`npm run server`) |
| Pedidos e saques por e-mail | sem tela | Comandos agendados no backend |

## Regras de negócio

**Comandas**
- Status no banco em inglês (`open`, `closed`, `paid`), traduzidos no front.
- Caminho: aberta → fechada → paga. A fechada pode ser reaberta; a paga não muda mais.
- Cada cliente cadastrado tem no máximo uma comanda sem pagar.
- O estoque baixa quando o item entra na comanda e volta quando sai dela.
- Só a comanda aberta pode ser excluída, e os itens voltam ao estoque.
- O pagamento é em dinheiro, em crédito da loja ou nos dois. Só a parte em dinheiro entra no caixa.
- Se o valor mudou em outro aparelho, a cobrança é recusada.

**Clientes e crédito**
- A lista mostra o campo "Saldo na Liga". "Consultar saldo" ou "Atualizar saldo" busca o saldo na LigaMagic pelo e-mail do cliente (`LigaCreditService`, `CREDIT_API_URL` e `CREDIT_API_KEY`). O botão fica desabilitado sem e-mail. O último saldo fica em `customers.liga_credit`, com a data em `liga_credit_at`, e só muda em "Atualizar saldo". Trocar o e-mail apaga o saldo guardado. Não vale como pagamento.
- O crédito registrado no Quasar é outro saldo, usado nas comandas. A tela não adiciona mais; só permite retirar o que já existe.
- O saldo é a soma das movimentações e nunca fica negativo.
- Cliente com comanda sem pagar ou com crédito não pode ser excluído.
- E-mail é obrigatório ao cadastrar e ao editar. Clientes anteriores ao campo podem estar sem ele até a próxima edição.
- `liga_id` (`ligaId` na API, "Nick na Liga" só na label) é opcional e serve de referência para integrações futuras. Dois clientes ativos não podem ter o mesmo.

**Caixa**
- Vendas da conveniência e comandas pagas entram sozinhas no caixa.
- O dia do lançamento é o de São Paulo; a aplicação roda em UTC.

**Relatórios**
- O fluxo de caixa é calculado na API (`ReportService`), por dia até 62 dias e por mês acima disso.
- Comandas por dia: conta pelo dia do pagamento, no horário de São Paulo; período de até 92 dias.
- Projeções e ideias (`ForecastService`): médias das últimas 12 semanas e regras fixas, sem IA. Exige 14 dias de histórico. Saques da LigaSegura não contam como gasto, mas reduzem o saldo.
- Estoque baixo: item com 5 unidades ou menos (`LOW_STOCK_THRESHOLD`), a mesma regra da tela de Estoque.
- Relatório novo: página em `src/pages/Reports/`, rota em `src/routes.ts`, título no `AdminLayout` e item na lista de `ReportsPage`.

**Pedidos e saques da LigaMagic/LigaSegura**
- `imap:import-withdrawals` lê os e-mails "Saque realizado" e lança cada saque como saída.
- O número da transação é único em `withdrawals`: o mesmo saque não entra duas vezes.
- `imap:import-orders` lê os e-mails "Pagamento Aprovado" e "Comprovante de Pagamento adicionado" e lança cada pedido como entrada, com controle em `orders`.
- O comprovante é enviado pelo comprador e entra no caixa sem conferência automática.
- Cancelamentos e estornos não são importados.

## Decisões técnicas

- **Regra de negócio fica no backend.** O front só mostra a mensagem quando a API responde `409`.
- **Ações de cadastro ficam em popup**, não na tela de listagem.
- **Cliente IMAP próprio** (`app/Mail/Inbox`), porque a imagem Docker não tem as extensões exigidas pela biblioteca avaliada.
- **Banco remoto protegido:** comandos destrutivos são bloqueados e `migrate` pede confirmação, mesmo com `APP_ENV=local`.
- **Sem `composer.lock`:** `composer require` ou `composer update` pode atualizar todas as dependências.

## Cuidados

> [!WARNING]
> Os `.env` locais podem apontar para a **produção**. Confira `DB_HOST` no backend e `VITE_API_URL` no front antes de testar qualquer coisa que grave dados.

- Não coloque senhas, dados de clientes nem conteúdo de `.env` em documentos, testes ou commits.
- Os testes do backend só rodam em SQLite na memória.

## Pendências

**Para ativar a importação por e-mail**
1. Publicar o backend, rodar a migration de `orders`, cadastrar as variáveis no Laravel Cloud e ativar o Scheduler.
2. Conferir os pedidos com `--dry-run`: ainda não foram testados com um e-mail real. Os saques já foram.

**Problemas conhecidos**
- Editar um usuário altera quem está logado, e não o usuário escolhido (`LoginController::update`).
- O `DatabaseSeeder` cria um usuário com senha fixa.
- O container `quasar` não conecta no MySQL local: um exige SSL e o outro está com SSL desligado.
- Torneios: há falhas na eliminação simples e nos empates.

**Ainda não existe**
- Excluir um lançamento do caixa.
- API completa de torneios (hoje só há a listagem).
- Pagamento de comanda em Pix ou cartão.
- Importação dos dados antigos que ficaram salvos no navegador.

## Como trabalhar no projeto

1. Textos da interface em pt-BR; código em inglês.
2. Antes de concluir: `npm run lint`, `npx tsc --noEmit` e `npm run build` no front; `composer lint` e `composer test` no backend.
3. Crie o relatório `reports/REL-AAAAMMDD-NN-<assunto>.md`.
4. Commits no padrão `feat:`, `fix:`, `docs:`.
5. Se uma regra ou pendência mudou, atualize este arquivo.
