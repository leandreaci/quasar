---
name: Quasar
description: Sistema interno da Void Store, desenhado como um booster lacrado.
colors:
  ink: "#14111b"
  surface: "#1d1926"
  raised: "#262131"
  line: "#2e2839"
  line-soft: "#231f2d"
  fg: "#ece8f4"
  muted: "#a69fb8"
  faint: "#8a8399"
  void: "#7c3aed"
  void-strong: "#5b21b6"
  void-soft: "#b9a3fb"
  mythic: "#e8613c"
  rare: "#d4a72c"
  uncommon: "#b8c2cc"
  common: "#5a5368"
typography:
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
rounded:
  lg: "8px"
  xl: "12px"
  2xl: "16px"
components:
  button-primary:
    backgroundColor: "{colors.void}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.void-strong}"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.fg}"
    rounded: "{rounded.xl}"
    height: "44px"
  input:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.fg}"
    rounded: "{rounded.xl}"
    height: "44px"
---

# Design System: Quasar

## Overview
**Creative North Star: "Booster lacrado"**

O fundo é fosco violeta-negro. A cor aparece quando informa algo: o que dá para tocar, o que vale mais, o que entrou ou saiu do caixa. O uso é no balcão, em pé e no meio de um atendimento, então as ações frequentes são grandes e os números se leem de relance.

**Key Characteristics:**
- Listas e tabelas abertas sobre o fundo, separadas por linhas finas.
- Ações do caixa, do estoque e de usuários em popup; a listagem fica limpa.
- Gemas de raridade como sistema de estado, sempre com texto ao lado.

## Colors
### Primary
- **Roxo Void** (#7c3aed): botão principal, navegação ativa e seleção. Hover em #5b21b6.
- **Void suave** (#b9a3fb): links, foco e aba ativa.
### Neutral
- **Tinta** (#14111b) é o fundo, **Superfície** (#1d1926) os painéis e **Elevado** (#262131) os controles secundários.
- **Texto** #ece8f4, secundário #a69fb8, auxiliar #8a8399.
### Tertiary
- **Raridade:** mítica #e8613c, rara #d4a72c, incomum #b8c2cc, comum #5a5368. Usada em margem do estoque, status de torneio e pódio.
- **Caixa:** `emerald-300` para entradas e `rose-300` para saídas, sempre com sinal ou ícone.
### Named Rules
**Regra do Roxo.** Roxo significa clicável ou selecionado. Nunca é decoração.

## Typography
Figtree em tudo, com algarismos tabulares. Escala fixa em rem: título de página 30px/800, números de resumo 24px/700, título de seção 18px/700, corpo 16px, tabelas e rótulos 14px, apoio 12px. Inputs têm 16px no celular para o iOS não dar zoom.

## Layout
Largura máxima `max-w-7xl`. Lista e painel lado a lado a partir de `xl` (`1fr` + 360px); abaixo disso, empilhados. O menu lateral de 256px vira gaveta abaixo de `lg`. A tabela do Estoque usa container queries (`@md`, `@2xl`, `@3xl`): as colunas somem conforme a largura da própria lista e o essencial vai para a linha do item, sem rolagem horizontal. Alvos de toque têm pelo menos 40px de altura. Suporte de 320px a 1920px, incluindo celular deitado.

## Elevation & Depth
Sem sombras. A profundidade vem do tom: tinta, superfície, elevado.

## Shapes
Controles com 12px, painéis com 16px, botões de ícone com 8px. O **selo serrilhado** (`.sealed`) aparece só no topo do painel de ação principal e dos popups. A **gema** (`.gem`) é um losango de 10px.

## Components
Ficam em `src/components/ui/`; as classes, em `styles.ts`.
- **Botões** (`buttonClass`): `primary`, `secondary`, `quiet`, `danger`; tamanhos `sm` 40px, `md` 44px, `lg` 48px. Botão só com ícone: `iconButtonClass`, 40px e `aria-label`.
- **Campos** (`Field`, `inputClass`): rótulo acima; a mensagem de erro substitui a dica.
- **Popup** (`Modal`): comanda, crédito do cliente, vender, lançar transação, cadastrar ou editar item e usuário e registrar entrada. Formulários longos usam `keepOnOutsideClick` para não perder o que foi digitado; `data-autofocus` marca o campo que recebe o foco.
- **Painel** (`SealedPanel`), **cabeçalho** (`PageHeader` com `Stats`), **alternância** (`Segmented`).
- **Quadro** (Tarefas): colunas em Superfície, cartões em Elevado. Todo movimento por arrastar tem um botão equivalente, para toque e teclado.
- **Estados:** `ListSkeleton`, `EmptyState`, `LoadError` (com "Tentar de novo") e `Toast` (`useToast`).

## Do's and Don'ts
### Do:
- **Do** usar os componentes de `src/components/ui/` antes de criar classes novas.
- **Do** mostrar "—" enquanto um valor não carregou; "R$ 0,00" seria lido como saldo real.
- **Do** confirmar exclusões na própria linha, com a ação por extenso ("Excluir item").
### Don't:
- **Don't** usar mais de um painel lacrado por tela.
- **Don't** colocar a venda ou formulários ao lado das listagens do Financeiro, do Estoque e de Usuários; use `Modal`.
- **Don't** montar páginas com grades de cards iguais.
- **Don't** informar algo só pela cor.
