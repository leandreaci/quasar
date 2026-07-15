export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: 'administrator' | 'funcionario';
  password?: string;
}
