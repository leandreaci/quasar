import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup
    .string()
    .required('O e-mail é obrigatório')
    .email('Insira um e-mail válido'),
  password: yup
    .string()
    .required('A senha é obrigatória')
    .min(4, 'A senha deve ter pelo menos 4 caracteres'),
}).required();
