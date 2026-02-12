import axios from "axios";
import type { AxiosInstance } from "axios";
import type { AuthResponse, User } from "../types/auth.types";

const API_URL = "http://127.0.0.1:8000";

class AuthServiceClass {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
    });

    this.api.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }
  getToken(): string | null {
    return localStorage.getItem("token");
  }

  setToken(token: string) {
    localStorage.setItem("token", token);
  }

  removeToken() {
    localStorage.removeItem("token");
  }
  setUser(user: User) {
    localStorage.setItem("user", JSON.stringify(user));
  }

  getUser(): User | null {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  removeUser() {
    localStorage.removeItem("user");
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const params = new URLSearchParams();
      params.append("username", email);
      params.append("password", password);

      const { data } = await this.api.post("/token", params, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const token = data.access_token;
      this.setToken(token);

      const user = await this.getCurrentUser();
      this.setUser(user);

      return { token, user };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error en la autenticación"
      );
    }
  }

  logout() {
    this.removeToken();
    this.removeUser();
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const user = this.getUser();
    return user?.rol === "admin";
  }

  async getCurrentUser(): Promise<User> {
    const { data } = await this.api.get<User>("/usuarios/me");
    return data;
  }

  async getUsuarios(): Promise<User[]> {
    const { data } = await this.api.get<User[]>("/usuarios");
    return data;
  }

  async getUsuarioById(id: number): Promise<User> {
    const { data } = await this.api.get<User>(`/usuarios/${id}`);
    return data;
  }


  async createUsuario(userData: {
    id: number;
    nombre: string;
    correo: string;
    rol: string;
    contrasena: string;
  }): Promise<User> {

    try {
      const { data } = await this.api.post<User>(
        "/usuarios/",
        userData
      );

      return data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error al crear el usuario"
      );
    }
  }

  async updateUsuario(id: number, userData: {
    id: number;
    nombre: string;
    correo: string;
    rol: string;
    contrasena: string;
  }): Promise<User> {

    const { data } = await this.api.put<User>(
      `/usuarios/${id}`,
      userData
    );

    return data;
  }

  async deleteUsuario(id: number): Promise<{ mensaje: string }> {
    const { data } = await this.api.delete(
      `/usuarios/${id}`
    );

    return data;
  }
}

export const AuthService = new AuthServiceClass();
