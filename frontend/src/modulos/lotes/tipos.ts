export type EstadoLote = "activo" | "trasladado" | "cosechado" | "inactivo";

export type UnidadResumen = {
  id: number;
  codigo: string;
  nombre: string;
};

/** Unidad del selector del formulario: lote_activo dice si ya está ocupada */
export type UnidadOpcion = UnidadResumen & {
  lote_activo: string | null;
};

export type Lote = {
  id: number;
  codigo: string;
  especie: string;
  cantidad_inicial: number;
  cantidad_actual: number;
  peso_promedio_inicial: number | null;
  talla_promedio_inicial: number | null;
  fecha_inicio: string;
  estado: EstadoLote;
  observaciones: string | null;
  unidad_produccion_id: number | null;
  unidad: UnidadResumen | null;
  biomasa_estimada_kg: number | null;
  creado_en: string;
  actualizado_en: string;
};

export const ESTADOS_LOTE: Record<EstadoLote, string> = {
  activo: "Activo",
  trasladado: "Trasladado",
  cosechado: "Cosechado",
  inactivo: "Inactivo",
};

export const ESPECIES_SUGERIDAS = [
  "Tilapia",
  "Trucha",
  "Carpa",
  "Salmón",
  "Bagre",
  "Cachama",
  "Bocachico",
  "Yamú",
];
