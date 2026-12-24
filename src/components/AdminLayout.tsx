import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router";
import { authService } from "../services/authService";
import type { User } from "../types/auth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/finance/categories')) return 'Categorias';
    if (path.startsWith('/finance/new')) return 'Nova Transação';
    if (path.startsWith('/finance')) return 'Financeiro';
    if (path.startsWith('/torneios/')) return 'Detalhes do Torneio';
    if (path.startsWith('/torneios')) return 'Torneios';
    if (path.startsWith("/estoque")) return "Estoque Conveniência";
    if (path.startsWith('/usuarios')) return 'Usuários';
    return 'Dashboard';
  };

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) {
      navigate("/login", { replace: true });
    } else {
      setCurrentUser(user);
      setIsCheckingAuth(false);
    }
  }, [navigate]);

  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <i className="fa-solid fa-spinner animate-spin text-4xl text-cyan-500"></i>
          <p className="text-slate-400 text-xs font-bold tracking-widest uppercase animate-pulse">Verificando sessão...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 bg-purple-900 text-purple-100 flex flex-col shadow-2xl z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="h-10 w-10 bg-white rounded-xl overflow-hidden flex items-center justify-center shadow-inner border border-purple-800/30">
            <img
              src="https://repositorio.sbrauble.com/arquivos/up/ecom/logo/6977a2a398386-4dhz8-jldw4-2230066046977a2a39838e.jpg"
              alt="Void Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-black text-white leading-none tracking-tight">QUASAR</h1>
            <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mt-1">By Void Store</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <MenuLink to="/" end icon={<i className="fa-solid fa-house"></i>}>Dashboard</MenuLink>
          <MenuLink to="/finance" icon={<i className="fa-solid fa-wallet"></i>}>Financeiro</MenuLink>
          <div className="pt-4 pb-2 px-3">
            <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Gestão</p>
          </div>
          <MenuLink to="/estoque" icon={<i className="fa-solid fa-box"></i>}>Estoque</MenuLink>
          <MenuLink to="/torneios" icon={<i className="fa-solid fa-trophy"></i>}>Torneios</MenuLink>
          <MenuLink to="/usuarios" icon={<i className="fa-solid fa-user-shield"></i>}>Usuários</MenuLink>
          <MenuLink to="/clientes" icon={<i className="fa-solid fa-users"></i>} disabled>Clientes</MenuLink>
        </nav>

        <div className="p-4 border-t border-purple-800/50 bg-purple-950/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-8 w-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-xs font-bold shrink-0">
              {currentUser?.avatar || 'LA'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{currentUser?.name || 'Leandro Andreaci'}</p>
              <p className="text-[10px] text-purple-400 truncate">{currentUser?.role || 'Store Manager'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="h-8 w-8 rounded-lg hover:bg-white/10 hover:text-white text-purple-300 transition-colors flex items-center justify-center text-sm cursor-pointer shrink-0"
            title="Sair"
          >
            <i className="fa-solid fa-right-from-bracket"></i>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-64">
        {/* Top Header */}
        <header className="sticky top-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between z-40">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <span>Quasar</span>
            <span className="text-slate-300">/</span>
            <span className="text-purple-900 font-bold capitalize">{getPageTitle()}</span>
          </div>

          <div className="flex items-center gap-4">
            <button className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors text-slate-500 text-sm">
              <i className="fa-solid fa-bell"></i>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function MenuLink({ to, children, icon, end, disabled }: { to: string, children: React.ReactNode, icon: React.ReactNode, end?: boolean, disabled?: boolean }) {
  if (disabled) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-purple-300/40 text-sm font-bold cursor-not-allowed grayscale">
        <span className="text-lg opacity-50">{icon}</span>
        {children}
        <span className="ml-auto text-[8px] bg-purple-800/50 px-1.5 py-0.5 rounded-full text-purple-400">EM BREVE</span>
      </div>
    );
  }

  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `
        flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold
        ${isActive 
          ? 'bg-white text-purple-900 shadow-xl shadow-purple-950/20' 
          : 'text-purple-300 hover:bg-purple-800/50 hover:text-white'}
      `}
    >
      <span className="text-lg">{icon}</span>
      {children}
    </NavLink>
  );
}
