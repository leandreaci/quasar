import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  layout("components/AdminLayout.tsx", [
    index("routes/dashboard.tsx"),
    route("finance", "routes/finance.tsx"),
    route("finance/new", "routes/new-transaction.tsx")
  ])
] satisfies RouteConfig;
