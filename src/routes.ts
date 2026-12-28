import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  route("login", "pages/Auth/LoginPage.tsx"),
  layout("components/AdminLayout.tsx", [
    index("pages/Dashboard/DashboardPage.tsx"),
    route("finance", "pages/Finance/FinancePage.tsx"),
    route("finance/categories", "pages/Finance/CategoriesPage.tsx"),
    route("torneios", "pages/Tournaments/TournamentsPage.tsx"),
    route("torneios/:id", "pages/Tournaments/TournamentDetailsPage.tsx"),
    route("estoque", "pages/Stock/StockPage.tsx"),
    route("comandas", "pages/Tabs/TabsPage.tsx"),
    route("tarefas", "pages/Tasks/TasksPage.tsx"),
    route("clientes", "pages/Customers/CustomersPage.tsx"),
    route("usuarios", "pages/Users/UsersPage.tsx"),
    route("relatorios", "pages/Reports/ReportsPage.tsx"),
    route("relatorios/fluxo-de-caixa", "pages/Reports/CashFlowPage.tsx"),
    route("relatorios/estoque-baixo", "pages/Reports/LowStockPage.tsx"),
    route("relatorios/comandas", "pages/Reports/TabsReportPage.tsx"),
    route("relatorios/projecoes", "pages/Reports/ForecastPage.tsx")
  ]),
] satisfies RouteConfig;
