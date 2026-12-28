import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router";
import { authService } from "../services/authService";
import type { User } from "../types/auth";
import { useTasks } from "../hooks/useTasks";
import { localDay } from "../utils/format";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser] = useState<User | null>(() => authService.getCurrentUser());
  const { tasks } = useTasks();
  // Lembrete do menu: o que ainda falta hoje, incluindo atrasadas e sem data
  const pendingTasks = tasks.filter((t) => t.status !== 'done' && (!t.dueDate || t.dueDate <= localDay())).length;
  // O menu mobile fica aberto apenas na rota em que foi aberto (fecha sozinho ao navegar)
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === location.pathname;
  const setMenuOpen = (open: boolean) => setMenuPath(open ? location.pathname : null);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/finance/categories')) return 'Categorias';
    if (path.startsWith('/finance')) return 'Financeiro';
    if (path.startsWith('/torneios/')) return 'Detalhes do torneio';
    if (path.startsWith('/torneios')) return 'Torneios';
    if (path.startsWith('/estoque')) return 'Estoque Conveniência';
    if (path.startsWith('/comandas')) return 'Comandas';
    if (path.startsWith('/tarefas')) return 'Tarefas';
    if (path.startsWith('/clientes')) return 'Clientes';
    if (path.startsWith('/usuarios')) return 'Usuários';
    if (path.startsWith('/relatorios/fluxo-de-caixa')) return 'Fluxo de caixa';
    if (path.startsWith('/relatorios/estoque-baixo')) return 'Estoque baixo';
    if (path.startsWith('/relatorios/comandas')) return 'Comandas por dia';
    return 'Dashboard';
  };

  useEffect(() => {
    if (!currentUser) navigate("/login", { replace: true });
  }, [currentUser, navigate]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuPath(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-center space-y-4">
          <i className="fa-solid fa-spinner animate-spin text-3xl text-void-soft" aria-hidden="true"></i>
          <p className="text-muted text-sm font-medium">Verificando sessão…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-ink font-sans text-fg">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-surface border-r border-line flex flex-col z-50 transition-[transform,visibility] duration-200 ease-out lg:visible lg:translate-x-0 ${menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="px-5 py-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl overflow-hidden ring-1 ring-line">
            <img
              src="/void-logo.png"
              alt="Void Store"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="font-extrabold text-lg leading-none tracking-tight">Quasar</p>
            <p className="text-xs text-muted mt-1">por Void Store</p>
          </div>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-1" aria-label="Principal">
          <MenuLink to="/" end icon="fa-house">Dashboard</MenuLink>
          <MenuLink to="/comandas" icon="fa-receipt">Comandas</MenuLink>
          <MenuLink to="/finance" icon="fa-wallet">Financeiro</MenuLink>
          <MenuLink to="/tarefas" icon="fa-list-check" badge={pendingTasks}>Tarefas</MenuLink>
          <p className="pt-6 pb-2 px-3 text-xs font-semibold text-faint">Gestão</p>
          <MenuLink to="/estoque" icon="fa-box-open">Estoque</MenuLink>
          <MenuLink to="/torneios" icon="fa-trophy">Torneios</MenuLink>
          <MenuLink to="/usuarios" icon="fa-user-shield">Usuários</MenuLink>
          <MenuLink to="/clientes" icon="fa-users">Clientes</MenuLink>
          <p className="pt-6 pb-2 px-3 text-xs font-semibold text-faint">Relatórios</p>
          <MenuLink to="/relatorios/fluxo-de-caixa" icon="fa-chart-column">Fluxo de caixa</MenuLink>
          <MenuLink to="/relatorios/comandas" icon="fa-calendar-day">Comandas por dia</MenuLink>
          <MenuLink to="/relatorios/estoque-baixo" icon="fa-triangle-exclamation">Estoque baixo</MenuLink>
        </nav>

        <div className="p-4 border-t border-line flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-9 w-9 rounded-full bg-void/20 text-void-soft flex items-center justify-center text-xs font-bold shrink-0">
              {currentUser.avatar || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{currentUser.name || 'Usuário'}</p>
              <p className="text-xs text-muted truncate">{currentUser.role || 'Gerente'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="h-9 w-9 rounded-lg text-muted hover:bg-raised hover:text-fg transition-colors flex items-center justify-center cursor-pointer shrink-0"
            title="Sair"
            aria-label="Sair"
          >
            <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="fixed inset-0 z-40 bg-ink/70 lg:hidden"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 lg:pl-64">
        <header className="sticky top-0 h-16 bg-ink border-b border-line px-4 sm:px-8 flex items-center justify-between z-30">
          <div className="flex items-center gap-3 text-sm">
            <button
              className="lg:hidden h-10 w-10 -ml-2 rounded-lg text-muted hover:bg-raised flex items-center justify-center cursor-pointer"
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <i className="fa-solid fa-bars" aria-hidden="true"></i>
            </button>
            <span className="text-faint hidden sm:inline">Quasar</span>
            <span className="text-line hidden sm:inline">/</span>
            <span className="font-semibold">{getPageTitle()}</span>
          </div>

        </header>

        <div className="p-4 sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function MenuLink({ to, children, icon, end, badge }: { to: string, children: React.ReactNode, icon: string, end?: boolean, badge?: number }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `
        flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-semibold
        ${isActive
          ? 'bg-void text-white'
          : 'text-muted hover:bg-raised hover:text-fg'}
      `}
    >
      <i className={`fa-solid ${icon} w-5 text-center`} aria-hidden="true"></i>
      {children}
      {!!badge && (
        <span className="ml-auto min-w-6 h-6 px-1.5 rounded-full bg-raised text-fg text-xs font-bold flex items-center justify-center">
          {badge}<span className="sr-only"> pendentes para hoje</span>
        </span>
      )}
    </NavLink>
  );
}
