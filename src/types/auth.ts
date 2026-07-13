export interface User {
  email: string;
  name: string;
  role: string;
  avatar: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  error?: string;
}
