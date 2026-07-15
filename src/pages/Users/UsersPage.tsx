import { useState, useEffect, useCallback } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { userService } from '../../services/userService';
import type { SystemUser } from '../../types/user';

const schema = yup.object({
  name: yup.string().required('Nome é obrigatório').min(3, 'Mínimo de 3 caracteres'),
  email: yup.string().email('E-mail inválido').required('E-mail é obrigatório'),
  role: yup.string().oneOf(['administrator', 'funcionario'], 'Selecione o tipo de acesso').required('Tipo de acesso é obrigatório'),
  password: yup.string().optional()
}).required();

interface UserFormData {
  name: string;
  email: string;
  role: 'administrator' | 'funcionario';
  password?: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'administrator' | 'funcionario'>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<UserFormData>,
    defaultValues: {
      name: '',
      email: '',
      role: 'funcionario',
      password: '',
    },
  });

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchUsers = async () => {
      try {
        const data = await userService.getUsers();
        if (active) {
          setUsers(data);
        }
      } catch (e) {
        console.error('Error fetching users:', e);
        showToast('Erro ao carregar usuários.', 'error');
      } finally {
        if (active) {
          setFetching(false);
        }
      }
    };
    fetchUsers();
    return () => {
      active = false;
    };
  }, [refreshTrigger, showToast]);

  const handleEditClick = (user: SystemUser) => {
    setEditingUser(user);
    setValue('name', user.name);
    setValue('email', user.email);
    setValue('role', user.role);
    setValue('password', ''); // Clear password for security/user choice
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    reset({
      name: '',
      email: '',
      role: 'funcionario',
      password: '',
    });
  };

  const onSubmit = async (data: UserFormData) => {
    const isEdit = !!editingUser;

    // Manual password requirements validation
    if (!isEdit && (!data.password || data.password.trim() === '')) {
      setError('password', { type: 'manual', message: 'Senha é obrigatória para novos usuários' });
      return;
    }
    if (data.password && data.password.length < 6) {
      setError('password', { type: 'manual', message: 'Senha deve ter pelo menos 6 caracteres' });
      return;
    }

    setLoading(true);
    try {
      if (isEdit && editingUser) {
        const updateData: Partial<SystemUser> = {
          name: data.name,
          email: data.email,
          role: data.role,
        };
        if (data.password && data.password.trim() !== '') {
          updateData.password = data.password;
        } else {
          // keep original password if blank
          updateData.password = editingUser.password;
        }

        await userService.updateUser(editingUser.id, updateData);
        showToast('Usuário atualizado com sucesso!');
        setEditingUser(null);
      } else {
        await userService.createUser({
          name: data.name,
          email: data.email,
          role: data.role,
          password: data.password || '',
        });
        showToast('Usuário criado com sucesso!');
      }
      reset({
        name: '',
        email: '',
        role: 'funcionario',
        password: '',
      });
      setRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error('Error saving user:', e);
      showToast('Erro ao salvar usuário.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    setShowDeleteConfirm(id);
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await userService.deleteUser(id);
      showToast('Usuário removido com sucesso!');
      setShowDeleteConfirm(null);
      if (editingUser?.id === id) {
        handleCancelEdit();
      }
      setRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error('Error deleting user:', e);
      showToast('Erro ao remover usuário.', 'error');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-xl transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${
          toast.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-100 shadow-emerald-950/5' 
            : 'bg-rose-50 text-rose-800 border-rose-100 shadow-rose-950/5'
        }`}>
          {toast.type === 'success' ? (
            <i className="fa-solid fa-circle-check text-emerald-500 text-lg"></i>
          ) : (
            <i className="fa-solid fa-circle-xmark text-rose-500 text-lg"></i>
          )}
          <span className="text-sm font-bold">{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="border-b border-purple-100 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-purple-900 tracking-tight flex items-center gap-3">
            <i className="fa-solid fa-users-gear text-purple-600"></i>
            Gestão de Usuários
          </h1>
          <p className="text-slate-500 text-sm">Cadastre, edite e configure as permissões de acesso da equipe.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Users List Container */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i className="fa-solid fa-magnifying-glass"></i>
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome ou e-mail..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-medium"
              />
            </div>
            
            {/* Role Filter Select */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <label className="text-xs font-black text-purple-950 uppercase tracking-wider shrink-0 hidden sm:inline">Cargo:</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | 'administrator' | 'funcionario')}
                className="w-full md:w-44 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold"
              >
                <option value="all">Todos os Cargos</option>
                <option value="administrator">Administrador</option>
                <option value="funcionario">Funcionário</option>
              </select>
            </div>
          </div>

          {/* List Card */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-purple-50/20 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-widest">Colaboradores ({filteredUsers.length})</h3>
            </div>
            
            <div className="divide-y divide-slate-100">
              {fetching ? (
                <div className="p-16 text-center space-y-3">
                  <i className="fa-solid fa-spinner animate-spin text-3xl text-purple-600"></i>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Carregando usuários...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fa-solid fa-users text-purple-200 text-2xl"></i>
                  </div>
                  <p className="text-slate-400 text-sm font-medium">Nenhum usuário correspondente encontrado.</p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className="px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-purple-50/5 transition-colors gap-4"
                  >
                    {/* User Info */}
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white font-extrabold flex items-center justify-center shadow-md shadow-purple-500/10 shrink-0 text-sm tracking-wider">
                        {getInitials(user.name)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-extrabold text-slate-800 text-base leading-tight">
                            {user.name}
                          </span>
                          
                          {/* Role Badge */}
                          {user.role === 'administrator' ? (
                            <span className="inline-flex items-center text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-100 tracking-wider">
                              <i className="fa-solid fa-crown text-[9px] mr-1"></i>
                              Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-100 tracking-wider">
                              <i className="fa-solid fa-user-gear text-[9px] mr-1"></i>
                              Funcinário
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <i className="fa-solid fa-envelope text-[10px]"></i>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Panel */}
                    <div className="flex items-center gap-3 sm:self-center">
                      {showDeleteConfirm === user.id ? (
                        <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-100 rounded-xl p-1 animate-in fade-in zoom-in-95 duration-200">
                          <span className="text-[10px] font-black text-rose-800 uppercase px-2">Excluir?</span>
                          <button
                            onClick={() => handleConfirmDelete(user.id)}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Sim
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(null)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditClick(user)}
                            className="h-9 w-9 bg-slate-50 hover:bg-purple-50 text-slate-500 hover:text-purple-600 border border-slate-200 hover:border-purple-200 rounded-xl transition-all flex items-center justify-center text-sm cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                            title="Editar"
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>
                          <button
                            onClick={() => handleDeleteClick(user.id)}
                            className="h-9 w-9 bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 rounded-xl transition-all flex items-center justify-center text-sm cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                            title="Excluir"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Create / Edit Sidebar Card */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 h-fit space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${editingUser ? 'bg-amber-500 animate-pulse' : 'bg-purple-600'}`}></span>
              <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider">
                {editingUser ? 'Editar Usuário' : 'Cadastrar Usuário'}
              </h3>
            </div>
            <p className="text-slate-400 text-xs font-medium mt-1">
              {editingUser ? `Atualizando informações de ${editingUser.name}` : 'Adicione um novo colaborador ao sistema.'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Input Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-user text-[10px] text-purple-400"></i>
                Nome Completo
              </label>
              <input
                type="text"
                {...register('name')}
                placeholder="Ex: Leandro Andreaci"
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.name ? 'border-rose-500' : 'border-slate-200'}`}
              />
              {errors.name && (
                <p className="text-[10px] text-rose-500 font-bold uppercase flex items-center gap-1 mt-1">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Input Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-envelope text-[10px] text-purple-400"></i>
                E-mail de Acesso
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="Ex: leandro@voidstore.com"
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.email ? 'border-rose-500' : 'border-slate-200'}`}
              />
              {errors.email && (
                <p className="text-[10px] text-rose-500 font-bold uppercase flex items-center gap-1 mt-1">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Select Role */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-shield-halved text-[10px] text-purple-400"></i>
                Tipo de Acesso
              </label>
              <select
                {...register('role')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold"
              >
                <option value="funcionario">Funcionário (Acesso Geral)</option>
                <option value="administrator">Administrador (Controle Total)</option>
              </select>
            </div>

            {/* Input Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <i className="fa-solid fa-lock text-[10px] text-purple-400"></i>
                Senha
              </label>
              <input
                type="password"
                {...register('password')}
                placeholder={editingUser ? "•••••••• (deixe em branco para manter)" : "Defina uma senha provisória"}
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.password ? 'border-rose-500' : 'border-slate-200'}`}
              />
              {editingUser && (
                <p className="text-[10px] text-slate-400 font-medium">
                  <i className="fa-solid fa-circle-info mr-1"></i>
                  Para manter a senha atual do colaborador, deixe este campo vazio.
                </p>
              )}
              {errors.password && (
                <p className="text-[10px] text-rose-500 font-bold uppercase flex items-center gap-1 mt-1">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Actions Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`w-full font-black py-3.5 rounded-xl transition-all shadow-xl active:scale-[0.98] text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 ${
                  editingUser 
                    ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-100' 
                    : 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-100'
                }`}
              >
                {editingUser ? (
                  <>
                    <i className="fa-solid fa-floppy-disk text-xs"></i>
                    {loading ? 'Salvando...' : 'Salvar Alterações'}
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-plus text-xs"></i>
                    {loading ? 'Criando...' : 'Cadastrar Colaborador'}
                  </>
                )}
              </button>

              {editingUser && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-3.5 rounded-xl transition-all text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 border border-slate-300"
                >
                  <i className="fa-solid fa-xmark text-xs"></i>
                  Cancelar Edição
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
