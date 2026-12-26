import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import React from 'react';

import type { Route } from "./+types/root";
import { buttonClass } from "./components/ui/styles";
import "./app.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

// eslint-disable-next-line react-refresh/only-export-components -- convenção do React Router
export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const stack = import.meta.env.DEV && error instanceof Error ? error.stack : undefined;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {notFound ? 'Página não encontrada' : 'Algo quebrou nesta tela'}
      </h1>
      <p className="text-muted max-w-prose">
        {notFound ? 'O endereço não existe ou mudou de lugar.' : 'Recarregue a página. Se continuar, avise o responsável pelo sistema.'}
      </p>
      <a href="/" className={`mt-3 ${buttonClass()}`}>Voltar ao início</a>
      {stack && (
        <pre className="mt-6 w-full max-w-4xl p-4 overflow-x-auto rounded-xl bg-surface text-left text-xs"><code>{stack}</code></pre>
      )}
    </main>
  );
}
