import axios from "axios";
import type { AuthResponse } from "../types/auth.types";

export const loginRequest = async (
  email: string,
  password: string
): Promise<AuthResponse> => {

/*   try {
    const { data } = await axios.post<AuthResponse>(
      "http://",
      {
        email,
        password,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return data;

  } catch (error: any) {

    throw new Error(error.response?.data?.detail || "Error en la autenticación");
  }
 */

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === "admin@plantas.com" && password === "1234") {
        resolve({
          user: {
            id: 1,
            nombre: "Administrador",
            correo: email,
            rol: "admin",
          },
          token: "mock-admin-token",
        });
      } else if (email === "usuario@plantas.com" && password === "1234") {
        resolve({
          user: {
            id: 2,
            nombre: "Usuario",
            correo: email,
            rol: "usuario",
          },
          token: "mock-user-token",
        });
      } else {
        reject(new Error("Credenciales incorrectas"));
      }
    }, 1000);
  });
};