import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { isAxiosError } from 'axios';
import { authService } from '../../services/authService';
import { loginSchema } from '../../schemas/loginSchema';
import { Field, FieldError, Icon } from '../../components/ui';
import { buttonClass, iconButtonClass, inputClass, linkClass } from '../../components/ui/styles';

type LoginFormInputs = typeof loginSchema.__outputType;

function loginErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Sem resposta do servidor. Confira a conexão e tente de novo.';
    if ([400, 401, 422].includes(error.response.status)) return 'E-mail ou senha incorretos.';
    return 'O servidor não conseguiu concluir o login. Tente de novo em instantes.';
  }
  return error instanceof Error ? error.message : 'Não foi possível entrar. Tente de novo.';
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (authService.isAuthenticated()) navigate('/', { replace: true });
  }, [navigate]);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInputs>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await authService.login(data.email, data.password);
      navigate('/', { replace: true });
    } catch (error) {
      setErrorMessage(loginErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid md:grid-cols-2 lg:grid-cols-[3fr_2fr] bg-ink font-sans text-fg">
      <div className="hidden md:block bg-cover bg-center" style={{ backgroundImage: "url('/quasar_banner.jpg')" }} />

      <div className="flex items-center justify-center px-5 sm:px-10 py-12">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-12">
            <img src="/void-logo.png" alt="Void Store" className="h-10 w-10 rounded-xl object-cover ring-1 ring-line" />
            <div>
              <p className="font-extrabold text-lg leading-none tracking-tight">Quasar</p>
              <p className="text-xs text-muted mt-1">por Void Store</p>
            </div>
          </div>

          <div className="sealed bg-surface rounded-b-2xl p-6 sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight mb-6">Entrar no Quasar</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {errorMessage && (
                <p role="alert" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-sm font-medium text-rose-200 flex gap-2.5">
                  <Icon name="fa-circle-exclamation" className="mt-0.5" />
                  {errorMessage}
                </p>
              )}

              <Field label="E-mail" error={errors.email?.message}>
                <input type="email" autoComplete="username" placeholder="seu-nome@voidstore.com" aria-invalid={!!errors.email} className={inputClass(!!errors.email)} {...register('email')} />
              </Field>

              <div>
                <label htmlFor="current-password" className="block text-sm font-semibold text-muted mb-1.5">Senha</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} id="current-password" autoComplete="current-password" aria-invalid={!!errors.password} className={`${inputClass(!!errors.password)} pr-12`} {...register('password')} />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'} className={`${iconButtonClass} absolute right-0.5 top-0.5`}>
                    <Icon name={showPassword ? 'fa-eye-slash' : 'fa-eye'} />
                  </button>
                </div>
                <FieldError message={errors.password?.message} />
              </div>

              <button type="submit" disabled={isLoading} className={buttonClass('primary', 'lg')}>
                {isLoading ? 'Entrando…' : 'Entrar'}
              </button>

              <div className="text-center">
                <button type="button" onClick={() => setShowHelp((v) => !v)} aria-expanded={showHelp} className={linkClass}>Esqueceu a senha?</button>
                {showHelp && <p className="mt-2 text-sm text-muted">Peça a um administrador para definir uma nova senha em Usuários.</p>}
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
