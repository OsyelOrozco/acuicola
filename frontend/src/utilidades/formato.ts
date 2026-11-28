/** "2025-01-15" -> "15/01/2025". Se arma a mano para que la zona horaria no cambie el día. */
export function fecha(iso: string | null): string {
  if (!iso) return "—";
  const [anio, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}

/** 12.5 -> "12.5 m³". Con decimales = 3: 0.025 -> "0.025 kg" */
export function numero(
  valor: number | null,
  sufijo = "",
  decimales = 2,
): string {
  if (valor === null) return "—";
  const texto = valor.toLocaleString("es-GT", {
    maximumFractionDigits: decimales,
  });
  return sufijo ? `${texto} ${sufijo}` : texto;
}

/** Fecha de hoy en hora local (no UTC), en formato "2026-11-28". */
export function hoyISO(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

/** Para formularios: campo numérico vacío -> null */
export function numeroONulo(texto: string): number | null {
  return texto.trim() === "" ? null : Number(texto);
}

/** Para formularios: texto vacío -> null */
export function textoONulo(texto: string): string | null {
  return texto.trim() === "" ? null : texto.trim();
}
