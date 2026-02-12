import axios from "axios";
import type { Planta } from "../types/inventario.types";

const API_URL = "http://127.0.0.1:8000";

export const InventarioService = {

  getInventario: async (): Promise<Planta[]> => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.get<Planta[]>(
        `${API_URL}/plantas`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error obteniendo inventario"
      );
    }
  },

  getById: async (id: string): Promise<Planta> => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.get<Planta>(
        `${API_URL}/plantas/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error obteniendo planta"
      );
    }
  },

  crearPlanta: async (planta: Planta): Promise<Planta> => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.post<Planta>(
        `${API_URL}/plantas`,
        planta,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error creando la planta"
      );
    }
  },

  actualizarPlanta: async (
    id: string,
    planta: Planta
  ): Promise<Planta> => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.put<Planta>(
        `${API_URL}/plantas/${id}`,
        planta,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error actualizando la planta"
      );
    }
  },

  eliminarPlanta: async (id: string): Promise<void> => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `${API_URL}/plantas/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error eliminando la planta"
      );
    }
  },

  actualizarStock: async (
    id: string,
    stock: number
  ): Promise<void> => {
    try {
      const token = localStorage.getItem("token");

      await axios.patch(
        `${API_URL}/plantas/${id}/stock`,
        null,
        {
          params: { cantidad: stock },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Error actualizando el stock"
      );
    }
  },
};
