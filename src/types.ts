export interface SalesData {
  cliente: string;
  pais: string;
  canal: string;
  formaDePago: string;
  producto: string;
  vendedor: string;
  fecha: Date;
  ventas: number;
  cantidad: number;
  id?: string; // For table keys
}

export interface FilterState {
  startDate: Date | null;
  endDate: Date | null;
  paises: string[];
  canales: string[];
  vendedores: string[];
  productos: string[];
  formasDePago: string[];
}

export interface FilePreviewData {
  headers: string[];
  rows: any[];
  fileName: string;
}
