import * as yup from 'yup';
import { parseCurrencyString } from '../utils/format';

export const transactionSchema = yup.object({
  description: yup.string().required('Descrição é obrigatória'),
  amount: yup.string()
    .required('Valor é obrigatório')
    .test('positive-number', 'O valor deve ser maior que zero', (value) => {
      if (!value) return false;
      const parsed = parseCurrencyString(value);
      return parsed > 0;
    }),
  type: yup.string().oneOf(['income', 'expense']).required(),
  categoryId: yup.string().required('Selecione uma categoria'),
}).required();
