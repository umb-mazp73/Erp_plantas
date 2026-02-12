export type Role = "admin" | "usuario";

export interface User {
  id: number;
  nombre: string;
  correo: string;
  rol: Role;
}


export interface AuthResponse {
  token: string;
  user: User;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  initialized: boolean;

  login: (user: User, token: string) => void;
  logout: () => void;

  hasRole: (role: Role) => boolean;
  hasAnyRole: (roles: Role[]) => boolean;
}
