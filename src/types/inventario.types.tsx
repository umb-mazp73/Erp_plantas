export type Status = "OPTIMO" | "MEDIO" | "BAJO" | "AGOTADO";

export interface Planta {
  id: string;
  botanico: string;
  comun: string;
  sku: string;
  stock: number;
  status: Status;
  price: number;
}