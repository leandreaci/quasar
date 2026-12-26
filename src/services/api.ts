import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to attach bearer token to every call
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('quasar_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/** Motivo que a API deu ao recusar a operação (409), já escrito para o usuário; nos outros erros, o texto padrão. */
export const apiMessage = (error: unknown, fallback: string): string =>
  axios.isAxiosError<{ message?: string }>(error) && error.response?.status === 409 && error.response.data.message
    ? error.response.data.message
    : fallback;

/** Junta todas as páginas de uma listagem paginada (`meta.last_page`). */
export const getAllPages = async <T,>(endpoint: string): Promise<T[]> => {
  const items: T[] = [];
  for (let page = 1, last = 1; page <= last; page++) {
    const { data } = await api.get<{ data: T[]; meta?: { last_page?: number } }>(endpoint, { params: { page, perPage: 500 } });
    if (!Array.isArray(data?.data)) throw new Error(`Resposta inesperada de ${endpoint}`);
    items.push(...data.data);
    last = data.meta?.last_page ?? 1;
  }
  return items;
};

export default api;

