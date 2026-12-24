import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  route("login", "pages/Auth/LoginPage.tsx"),
  layout("components/AdminLayout.tsx", [
    index("pages/Dashboard/DashboardPage.tsx"),
    route("finance", "pages/Finance/FinancePage.tsx"),
    route("finance/categories", "pages/Finance/CategoriesPage.tsx"),
    route("finance/new", "pages/Finance/NewTransactionPage.tsx"),
    route("torneios", "pages/Tournaments/TournamentsPage.tsx"),
    route("torneios/:id", "pages/Tournaments/TournamentDetailsPage.tsx"),
    route("estoque", "pages/Stock/StockPage.tsx"),
    route("usuarios", "pages/Users/UsersPage.tsx")
  ]),
] satisfies RouteConfig;
