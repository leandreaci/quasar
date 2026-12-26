# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Dono e funcionários da Void Store (loja de cards/TCG, focada em Magic: The Gathering). Eles usam o sistema no balcão, durante o expediente e nos torneios. O uso é rápido, muitas vezes em pé e no meio de um atendimento.

## Product Purpose
O Quasar é o sistema de gestão interno da loja. Ele substitui a planilha `guidelines/controle_financeiro_void.xlsx` (fluxo de caixa, buylist de singles, estoque da conveniência, DRE mensal, dashboard) e também organiza os torneios. Sucesso significa registrar uma operação em segundos e ter os números do caixa sempre confiáveis.

## Positioning
É uma ferramenta feita para uma loja de TCG específica: ela junta o financeiro, o estoque da conveniência e os torneios (Swiss e eliminação simples, Commander/cEDH) em um só lugar.

## Operating Context
- O ambiente é o balcão da loja e as mesas de torneio, durante o atendimento.
- Usado em desktop, tablet e celular.
- A planilha de referência fica em `guidelines/`.

## Capabilities and Constraints
- Módulos: Dashboard, Financeiro (transações, categorias), Estoque Conveniência, Torneios, Usuários (administrador/funcionário).
- Stack existente: React Router v7, Tailwind v4, @base-ui/react, react-hook-form, Recharts, json-server (alguns módulos usam backend mockado).
- Moeda em BRL e interface em pt-BR.

## Brand Commitments
- Nome: **Void** (Void Store). O produto se chama Quasar.
- O roxo é a cor da marca e precisa ser mantido. Todo o resto pode ser repensado.
- Voz: pt-BR, direta, voz ativa, botões com a ação exata.

## Evidence on Hand
- Dados reais da planilha (`guidelines/controle_financeiro_void.xlsx`).
- Não há logo nem fontes oficiais.

## Product Principles
1. Velocidade no balcão: as ações frequentes ficam a um ou dois toques.
2. Os números precisam ser confiáveis e fáceis de ler de relance.
3. Uma interface só, consistente entre os módulos.
4. Funciona bem do celular ao desktop.
