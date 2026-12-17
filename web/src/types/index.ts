export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
  created_at: string;
}

export interface VarianteStock {
  id: string;
  producto_id: string;
  talle: string;
  color: string;
  cantidad: number;
  precio: number;
  visible_en_catalogo: boolean;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string | null;
  categoria_id: string;
  imagenes: string[];
  activo: boolean;
  genero?: string;
  tipo_talle: string;
  precio_promocional?: number | null;
  promocion_sin_precio_anterior?: boolean;
  en_oferta?: boolean;
  created_at: string;
  variantes_stock?: VarianteStock[];
}

/** Lo mínimo para mostrar un producto en la grilla. */
export interface ProductoTarjeta {
  id: string;
  nombre: string;
  categoria_id: string;
  genero: string | null;
  imagen: string | null;
  /** Menor precio entre las variantes con stock. */
  precio: number;
  variosPrecios: boolean;
  precio_promocional: number | null;
  promocion_sin_precio_anterior: boolean;
  en_oferta: boolean;
}

export interface CartItem {
  variante_id: string;
  producto: Producto;
  variante: VarianteStock;
  cantidad: number;
}
