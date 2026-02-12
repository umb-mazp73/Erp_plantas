import axios from "axios";
import type { Planta } from "../types/inventario.types";

/* mock */
const inventarioMock: Planta[] = [
  { id: "#PL-081", botanico: "Monstera deliciosa", comun: "Costilla de Adán", sku: "MON-DEL-L", stock: 10, status: "OPTIMO", price: 35 },
  { id: "#PL-042", botanico: "Ficus lyrata", comun: "Higuera de hoja de violín", sku: "FIC-LYR-XL", stock: 8, status: "OPTIMO", price: 85 },
  { id: "#PL-089", botanico: "Sansevieria trifasciata", comun: "Lengua de suegra", sku: "SAN-TRI-M", stock: 1, status: "AGOTADO", price: 18.5 },
  { id: "#PL-115", botanico: "Zamioculcas zamiifolia", comun: "Planta ZZ", sku: "ZAM-ZAM-M", stock: 22, status: "MEDIO", price: 28 },
];


export const InventarioService = {
  getInventario: async (): Promise<Planta[]> => {
    /* Conexión real FastAPI con Axios
    try {
      const { data } = await axios.get<Planta[]>("http://");
      return data;
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || "Error obteniendo inventario");
    }
    */

    // mock
    return new Promise((resolve) => setTimeout(() => resolve(inventarioMock), 800));
  },

  getById: async (id: string): Promise<Planta | undefined> => {
    /*
    try {
      const { data } = await axios.get<Planta>(`http://`);
      return data;
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || "Error obteniendo planta");
    }
    */

    //mock
    return new Promise((resolve) => setTimeout(() => resolve(inventarioMock.find((p) => p.id === id)), 500));
  },
};