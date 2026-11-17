export type TipoUnidad =
  | "tanque"
  | "estanque"
  | "jaula"
  | "sistema_especializado";
export type EstadoUnidad = "activo" | "mantenimiento" | "inactivo";

export type Unidad = {
  id: number;
  codigo: string;
  nombre: string;
  tipo: TipoUnidad;
  estado: EstadoUnidad;
  capacidad_maxima: number | null;
  area: number | null;
  profundidad: number | null;
  descripcion: string | null;
  fecha_construccion: string | null;
  ultimo_mantenimiento: string | null;
  creado_en: string;
  actualizado_en: string;
};

export const TIPOS: Record<TipoUnidad, string> = {
  tanque: "Tanque",
  estanque: "Estanque",
  jaula: "Jaula",
  sistema_especializado: "Sistema especializado",
};

export const ESTADOS: Record<EstadoUnidad, string> = {
  activo: "Activo",
  mantenimiento: "En mantenimiento",
  inactivo: "Inactivo",
};
