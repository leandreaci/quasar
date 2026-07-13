import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { authService } from '../../services/authService';
import { loginSchema } from '../../schemas/loginSchema';

type LoginFormInputs = typeof loginSchema.__outputType;

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (authService.isAuthenticated()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await authService.login(data.email, data.password);
      navigate('/', { replace: true });
    } catch (error: any) {
      setErrorMessage(error.message || 'Ocorreu um erro ao fazer login. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-900 font-sans text-slate-100 antialiased overflow-hidden">
      {/* Visual Side Banner (Visible on md and up) */}
      <div className="hidden md:flex md:w-1/2 lg:w-3/5 relative items-center justify-center p-12 overflow-hidden bg-purple-950">
        {/* Background Image with overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-10000 hover:scale-105"
          style={{ backgroundImage: `url('/quasar_banner.jpg')` }}
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/95 via-purple-900/80 to-transparent mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-slate-950/80" />

        {/* Content overlaid on image */}
        <div className="relative z-10 w-full max-w-lg space-y-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-white rounded-2xl overflow-hidden flex items-center justify-center shadow-2xl border border-white/20">
              <img
                src="https://repositorio.sbrauble.com/arquivos/up/ecom/logo/6977a2a398386-4dhz8-jldw4-2230066046977a2a39838e.jpg"
                alt="Void Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-wider leading-none">QUASAR</h2>
              <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest mt-1">BY VOID STORE</p>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight">
              O Centro de Comando da <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Void Store</span>
            </h1>
            <p className="text-slate-300 text-base leading-relaxed">
              Monitore faturamento em tempo real, gerencie ligas e torneios de card games e coordene clientes e estoque em uma única plataforma integrada e de alto desempenho.
            </p>
          </div>

          {/* Feature Badges with Glassmorphism */}
          <div className="grid grid-cols-3 gap-4 pt-6">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 group">
              <div className="h-8 w-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-chart-line"></i>
              </div>
              <p className="text-xs font-semibold text-slate-400">Financeiro</p>
              <p className="text-[10px] text-slate-500">Dados consolidados</p>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 group">
              <div className="h-8 w-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-trophy"></i>
              </div>
              <p className="text-xs font-semibold text-slate-400">Torneios</p>
              <p className="text-[10px] text-slate-500">Suporte a Suíço e cEDH</p>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 group">
              <div className="h-8 w-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-users"></i>
              </div>
              <p className="text-xs font-semibold text-slate-400">Clientes</p>
              <p className="text-[10px] text-slate-500">Gestão e engajamento</p>
            </div>
          </div>
        </div>

        {/* Decorative Light Glows */}
        <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />
      </div>

      {/* Form Side */}
      <div className="w-full md:w-1/2 lg:w-2/5 flex flex-col justify-center items-center px-6 sm:px-12 lg:px-16 py-12 bg-slate-900 border-l border-slate-800 relative">
        <div className="w-full max-w-md space-y-8 z-10">
          
          {/* Logo for mobile only */}
          <div className="flex md:hidden items-center justify-center gap-3 mb-8">
            <div className="h-10 w-10 bg-white rounded-xl overflow-hidden flex items-center justify-center shadow-lg">
              <img
                src="https://repositorio.sbrauble.com/arquivos/up/ecom/logo/6977a2a398386-4dhz8-jldw4-2230066046977a2a39838e.jpg"
                alt="Void Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-wider leading-none">QUASAR</h2>
              <p className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest mt-1">BY VOID STORE</p>
            </div>
          </div>

          {/* Heading */}
          <div className="text-left space-y-2">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Boas-vindas de volta
            </h2>
            <p className="text-slate-400 text-sm">
              Entre com suas credenciais de administrador para acessar o painel.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            
            {/* Error Message Card */}
            {errorMessage && (
              <div className="p-4 bg-red-950/50 border border-red-500/30 rounded-xl flex items-start gap-3 text-red-200 text-xs animate-in fade-in slide-in-from-top-2 duration-300">
                <i className="fa-solid fa-circle-exclamation text-red-400 text-base mt-0.5 shrink-0"></i>
                <div className="flex-1">
                  <p className="font-bold">Falha na autenticação</p>
                  <p className="mt-0.5 text-red-300/95 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                E-mail Institucional
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-cyan-400 transition-colors">
                  <i className="fa-solid fa-envelope"></i>
                </div>
                <input
                  type="email"
                  id="email"
                  autoComplete="username"
                  required
                  placeholder="seu-nome@voidstore.com"
                  className={`w-full pl-11 pr-4 py-3 bg-slate-950/60 border rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-200
                    ${errors.email 
                      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' 
                      : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/10'
                    }`}
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-[11px] font-medium flex items-center gap-1.5 mt-1 animate-in fade-in duration-200">
                  <i className="fa-solid fa-circle-exclamation text-[10px]"></i>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="current-password" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Senha
                </label>
                <a 
                  href="#forgot" 
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Por favor, entre em contato com o suporte da TI ou do financeiro para redefinir sua senha.');
                  }}
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 hover:underline transition-all"
                >
                  Esqueceu a senha?
                </a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-cyan-400 transition-colors">
                  <i className="fa-solid fa-lock"></i>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="current-password"
                  autoComplete="current-password"
                  required
                  placeholder="Sua senha secreta"
                  className={`w-full pl-11 pr-12 py-3 bg-slate-950/60 border rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-200
                    ${errors.password 
                      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' 
                      : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/10'
                    }`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors text-sm"
                  aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-[11px] font-medium flex items-center gap-1.5 mt-1 animate-in fade-in duration-200">
                  <i className="fa-solid fa-circle-exclamation text-[10px]"></i>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 rounded border-slate-800 bg-slate-950 text-cyan-600 focus:ring-cyan-500/20 focus:ring-offset-slate-900 focus:ring-2"
              />
              <label htmlFor="remember-me" className="ml-2 block text-xs font-semibold text-slate-300 cursor-pointer select-none">
                Lembrar minha assinatura neste dispositivo
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full relative py-3.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-extrabold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 shadow-lg shadow-purple-950/50 hover:shadow-purple-900/40 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed disabled:active:scale-100 overflow-hidden group cursor-pointer"
            >
              {/* Button inner content */}
              <span className="flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <i className="fa-solid fa-spinner animate-spin text-base"></i>
                    Autenticando...
                  </>
                ) : (
                  <>
                    Entrar no Painel
                    <i className="fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition-transform"></i>
                  </>
                )}
              </span>
            </button>

            {/* Mock Credentials Help */}
            <div className="pt-2 p-3 bg-slate-950/30 rounded-xl border border-slate-800/40 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Acesso de Demonstração</p>
              <p className="text-[11px] text-slate-400">
                E-mail: <code className="text-cyan-400 font-mono select-all">leandro@voidstore.com</code> <br />
                Senha: <code className="text-cyan-400 font-mono select-all">quasar123</code>
              </p>
            </div>

          </form>
        </div>

        {/* Subtle background art elements */}
        <div className="absolute top-10 right-10 h-32 w-32 rounded-full bg-indigo-500/5 blur-[50px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 h-32 w-32 rounded-full bg-cyan-500/5 blur-[50px] pointer-events-none" />

        {/* Footer info */}
        <div className="absolute bottom-6 text-center text-slate-500 text-[10px]">
          <p>© {new Date().getFullYear()} Quasar Void Store. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  );
}
