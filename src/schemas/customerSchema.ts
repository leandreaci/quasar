import * as yup from 'yup';
import { onlyDigits } from '../utils/format';

export const customerSchema = yup.object({
  name: yup.string().trim().required('Informe o nome').min(3, 'Use pelo menos 3 caracteres'),
  email: yup.string().trim().required('Informe o e-mail').email('Informe um e-mail válido').max(255, 'Use no máximo 255 caracteres'),
  phone: yup.string()
    .required('Informe o telefone')
    .test('phone', 'Informe o DDD e o número completo', (value) => [10, 11].includes(onlyDigits(value ?? '').length)),
  ligaId: yup.string().trim().max(100, 'Use no máximo 100 caracteres').default(''),
  address: yup.string().trim().default(''),
}).required();
