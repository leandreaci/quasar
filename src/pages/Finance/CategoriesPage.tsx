import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { financeService } from '../../services/financeService';
import { type Category } from '../../types/finance';

const schema = yup.object({
  name: yup.string().required('Nome da categoria é obrigatório').min(2, 'O nome deve ter pelo menos 2 caracteres'),
  color: yup.string().required('Selecione uma cor').matches(/^#[0-9A-Fa-f]{6}$/, 'Cor inválida'),
}).required();

interface CategoryFormData {
  name: string;
  color: string;
}

const PRESET_COLORS = [
  '#9333ea', // Purple
  '#2563eb', // Blue
  '#059669', // Emerald
  '#e11d48', // Rose
  '#d97706', // Amber
  '#4f46e5', // Indigo
  '#db2777', // Pink
  '#0d9488', // Teal
  '#4b5563', // Gray
];

export default function CategoriesPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      name: '',
      color: '#9333ea',
    },
  });

  const selectedColor = watch('color');

  const fetchCategories = async () => {
    try {
      const data = await financeService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const onSubmit = async (data: CategoryFormData) => {
    setLoading(true);
    try {
      if (editingCategory) {
        await financeService.updateCategory(editingCategory.id, data);
        setEditingCategory(null);
      } else {
        await financeService.addCategory(data);
      }
      reset({ name: '', color: '#9333ea' });
      await fetchCategories();
    } catch (error) {
      console.error('Error saving category:', error);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (category: Category) => {
    setEditingCategory(category);
    reset({ name: category.name, color: category.color });
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    reset({ name: '', color: '#9333ea' });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-purple-100 pb-6">
        <button 
          onClick={() => navigate(-1)}
          className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-purple-600 hover:border-purple-200 transition-all shadow-sm cursor-pointer"
        >
          <i className="fa-solid fa-arrow-left text-sm"></i>
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-purple-900 tracking-tight">Categorias</h1>
          <p className="text-slate-500 text-sm">Gerencie as categorias de transações do Quasar.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Registration Form */}
        <div className="md:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 h-fit space-y-6">
          <div>
            <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider mb-1">
              {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
            </h3>
            <p className="text-slate-400 text-xs font-medium">
              {editingCategory 
                ? 'Altere o nome ou a cor da categoria selecionada.' 
                : 'Cadastre um novo grupo para classificar seus lançamentos.'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Nome</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Ex: Suplementos"
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.name ? 'border-rose-500' : 'border-slate-200'}`}
              />
              {errors.name && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Selecione uma Cor</label>
              <div className="grid grid-cols-5 gap-2.5">
                {PRESET_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setValue('color', color, { shouldValidate: true })}
                    className={`h-8 w-8 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${selectedColor === color ? 'border-purple-900 scale-110 shadow' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: color }}
                    title={color}
                  >
                    {selectedColor === color && (
                      <span className="text-white text-[10px] font-bold">✓</span>
                    )}
                  </button>
                ))}
                
                {/* Custom Color Input */}
                 <label 
                  className={`h-8 w-8 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center relative ${!PRESET_COLORS.includes(selectedColor) ? 'border-purple-900 scale-110 shadow' : 'border-slate-200 hover:scale-105'}`}
                  style={{ backgroundColor: !PRESET_COLORS.includes(selectedColor) ? selectedColor : '#ffffff' }}
                  title="Cor personalizada"
                >
                  <i className={`fa-solid fa-palette text-sm ${!PRESET_COLORS.includes(selectedColor) ? 'text-white' : 'text-slate-400'}`}></i>
                  <input
                    type="color"
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                    value={selectedColor}
                    onChange={(e) => setValue('color', e.target.value, { shouldValidate: true })}
                  />
                </label>
              </div>
              <input type="hidden" {...register('color')} />
              {errors.color && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.color.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black py-3.5 rounded-xl transition-all shadow-xl shadow-purple-100 active:scale-[0.98] text-xs uppercase tracking-widest mt-4 cursor-pointer"
            >
              {loading ? 'Salvando...' : editingCategory ? 'Salvar Alterações' : 'Cadastrar Categoria'}
            </button>

            {editingCategory && (
              <button
                type="button"
                onClick={cancelEdit}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3.5 rounded-xl transition-all text-xs uppercase tracking-widest mt-2 cursor-pointer text-center"
              >
                Cancelar Edição
              </button>
            )}
          </form>
        </div>

        {/* Categories List */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-purple-50/20 border-b border-slate-100">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-widest">Categorias Cadastradas</h3>
            </div>
            
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {categories.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fa-solid fa-folder-open text-purple-200 text-xl"></i>
                  </div>
                  <p className="text-slate-400 text-sm font-medium">Nenhuma categoria cadastrada.</p>
                </div>
              ) : (
                categories.map((c) => (
                  <div key={c.id} className="px-6 py-4 flex items-center justify-between hover:bg-purple-50/10 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div 
                        className="h-5 w-5 rounded-full shadow-sm border border-slate-200/50" 
                        style={{ backgroundColor: c.color }} 
                      />
                      <span className="font-bold text-slate-800 text-sm group-hover:text-purple-900 transition-colors">
                        {c.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => startEdit(c)}
                        className="h-8 w-8 flex items-center justify-center rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 hover:scale-105 transition-all cursor-pointer border border-purple-100"
                        title="Editar Categoria"
                      >
                        <i className="fa-solid fa-pencil text-xs"></i>
                      </button>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2.5 py-1 rounded-full group-hover:bg-purple-50 group-hover:text-purple-700 transition-all">
                        ID: {c.id}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
