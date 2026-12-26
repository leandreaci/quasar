import { useState, useEffect } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { userService } from '../../services/userService';
import type { SystemUser } from '../../types/user';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Field, FieldError, Icon, ListSkeleton, LoadError, PageHeader, Stat, Stats, Toast } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, iconButtonClass, inputClass, linkClass } from '../../components/ui/styles';

const schema = yup.object({
  name: yup.string().required('Informe o nome').min(3, 'Use pelo menos 3 caracteres'),
  email: yup.string().email('E-mail inválido').required('Informe o e-mail'),
  role: yup.string().oneOf(['administrator', 'funcionario'], 'Selecione o tipo de acesso').required('Selecione o tipo de acesso'),
  password: yup.string().optional(),
}).required();

type Role = SystemUser['role'];

interface UserFormData {
  name: string;
  email: string;
  role: Role;
  password?: string;
}

const EMPTY_FORM: UserFormData = { name: '', email: '', role: 'funcionario', password: '' };
const ROLE_LABEL: Record<Role, string> = { administrator: 'Administrador', funcionario: 'Funcionário' };

const initialsOf = (name: string) => name.split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase();

export default function UsersPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const { toast, showToast } = useToast();

  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<UserFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<UserFormData>,
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    let active = true;
    userService.getUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching users:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  /** Sem usuário, abre o cadastro; com usuário, abre a edição. */
  const openForm = (user: SystemUser | null) => {
    setEditingUser(user);
    setSaveError(false);
    reset(user ? { name: user.name, email: user.email, role: user.role, password: '' } : EMPTY_FORM);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (!saving) setFormOpen(false);
  };

  const onSubmit = async (data: UserFormData) => {
    const password = data.password?.trim() ? data.password : undefined;
    if (!editingUser && !password) {
      setError('password', { type: 'manual', message: 'Defina uma senha para o novo usuário' });
      return;
    }
    if (password && password.length < 6) {
      setError('password', { type: 'manual', message: 'Use pelo menos 6 caracteres' });
      return;
    }

    setSaving(true);
    setSaveError(false);
    const { name, email, role } = data;
    try {
      if (editingUser) {
        await userService.updateUser(editingUser.id, { name, email, role, password: password ?? editingUser.password });
        showToast('Alterações salvas.');
      } else {
        await userService.createUser({ name, email, role, password });
        showToast('Usuário cadastrado.');
      }
      setFormOpen(false);
      reload();
    } catch (e) {
      console.error('Error saving user:', e);
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await userService.deleteUser(id);
      showToast('Usuário excluído.');
      reload();
    } catch (e) {
      console.error('Error deleting user:', e);
      showToast('Não foi possível excluir o usuário.', 'error');
    } finally {
      setConfirmDelete(null);
    }
  };

  const term = searchTerm.toLowerCase();
  const filteredUsers = users.filter((u) =>
    (u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)) &&
    (roleFilter === 'all' || u.role === roleFilter));
  const admins = users.filter((u) => u.role === 'administrator').length;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader title="Usuários" description="Quem acessa o Quasar e com qual permissão.">
        {status === 'ready' && (
          <Stats>
            <Stat label="Administradores">{admins}</Stat>
            <Stat label="Funcionários">{users.length - admins}</Stat>
          </Stats>
        )}
      </PageHeader>

      <section aria-label="Equipe" className="min-w-0 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Icon name="fa-magnifying-glass" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint text-sm" />
            <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar por nome ou e-mail" aria-label="Buscar usuário" className={`${inputClass()} pl-10!`} />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as 'all' | Role)} aria-label="Filtrar por acesso" className={`${inputClass()} sm:w-52!`}>
            <option value="all">Todos os acessos</option>
            <option value="administrator">Administrador</option>
            <option value="funcionario">Funcionário</option>
          </select>
          <button type="button" onClick={() => openForm(null)} className={buttonClass()}><Icon name="fa-plus" />Novo usuário</button>
        </div>

        {status === 'loading' && <ListSkeleton label="Carregando usuários" />}
        {status === 'error' && <LoadError message="Não foi possível carregar os usuários." onRetry={() => { setStatus('loading'); reload(); }} />}
        {status === 'ready' && filteredUsers.length === 0 && (
          users.length === 0 ? (
            <EmptyState title="Nenhum usuário ainda.">
              <button type="button" onClick={() => openForm(null)} className={linkClass}>Cadastrar o primeiro usuário</button>
            </EmptyState>
          ) : (
            <EmptyState title="Nenhum usuário corresponde à busca.">
              <button type="button" onClick={() => { setSearchTerm(''); setRoleFilter('all'); }} className={linkClass}>Limpar filtros</button>
            </EmptyState>
          )
        )}
        {status === 'ready' && filteredUsers.length > 0 && (
          <ul className="divide-y divide-line-soft border-y border-line">
            {filteredUsers.map((user) => (
              <li key={user.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 py-3 px-2`}>
                <span className="h-10 w-10 rounded-full bg-raised text-muted font-bold flex items-center justify-center shrink-0 text-sm" aria-hidden="true">{initialsOf(user.name)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{user.name}</p>
                  <p className="text-xs text-muted truncate"><span className="sm:hidden">{ROLE_LABEL[user.role]} · </span>{user.email}</p>
                </div>
                <span className="hidden sm:block text-sm text-muted">{ROLE_LABEL[user.role]}</span>
                {confirmDelete === user.id ? (
                  <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:w-auto">
                    <button type="button" onClick={() => handleDelete(user.id)} className={buttonClass('danger', 'sm')}>Excluir usuário</button>
                    <button type="button" autoFocus onClick={() => setConfirmDelete(null)} className={buttonClass('secondary', 'sm')}>Manter</button>
                  </div>
                ) : (
                  <div className="flex">
                    <button type="button" onClick={() => openForm(user)} aria-label={`Editar ${user.name}`} title="Editar" className={iconButtonClass}><Icon name="fa-pen" /></button>
                    <button type="button" onClick={() => setConfirmDelete(user.id)} aria-label={`Excluir ${user.name}`} title="Excluir" className={`${iconButtonClass} hover:text-rose-300!`}><Icon name="fa-trash" /></button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal open={formOpen} onClose={closeForm} title={editingUser ? 'Editar usuário' : 'Novo usuário'} description={editingUser?.name} keepOnOutsideClick>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Nome completo" error={errors.name?.message}>
            <input type="text" data-autofocus autoComplete="off" {...register('name')} aria-invalid={!!errors.name} className={inputClass(!!errors.name)} />
          </Field>
          <Field label="E-mail" error={errors.email?.message}>
            <input type="email" autoComplete="off" {...register('email')} placeholder="nome@voidstore.com" aria-invalid={!!errors.email} className={inputClass(!!errors.email)} />
          </Field>
          <Field label="Acesso" error={errors.role?.message}>
            <select {...register('role')} className={inputClass(!!errors.role)}>
              <option value="funcionario">Funcionário (acesso geral)</option>
              <option value="administrator">Administrador (controle total)</option>
            </select>
          </Field>
          <Field label="Senha" error={errors.password?.message} hint={editingUser ? 'Deixe em branco para manter a senha atual.' : 'Pelo menos 6 caracteres.'}>
            <input type="password" autoComplete="new-password" {...register('password')} aria-invalid={!!errors.password} className={inputClass(!!errors.password)} />
          </Field>
          <div className="space-y-2 pt-2">
            {saveError && <FieldError message="Não foi possível salvar. Seus dados continuam aqui; tente de novo." />}
            <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>
              {saving ? 'Salvando…' : editingUser ? 'Salvar alterações' : 'Cadastrar usuário'}
            </button>
            <button type="button" onClick={closeForm} disabled={saving} className={`${buttonClass('quiet')} w-full`}>Cancelar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
