export interface User {
  id: number;
  nombre: string;
  correo: string;
  rol: "admin" | "usuario";
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}