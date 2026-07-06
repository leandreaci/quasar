import * as yup from 'yup';

export const categorySchema = yup.object({
  name: yup.string().required('Nome da categoria é obrigatório').min(2, 'O nome deve ter pelo menos 2 caracteres'),
  color: yup.string().required('Selecione uma cor').matches(/^#[0-9A-Fa-f]{6}$/, 'Cor inválida'),
}).required();
