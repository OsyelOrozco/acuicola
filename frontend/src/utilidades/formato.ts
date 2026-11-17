/** "2025-01-15" -> "15/01/2025". Se arma a mano para que la zona horaria no cambie el día. */
export function fecha(iso: string | null): string {
  if (!iso) return "—";
  const [anio, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}

/** 12.5 -> "12.5 m³" */
export function numero(valor: number | null, sufijo = ""): string {
  if (valor === null) return "—";
  const texto = valor.toLocaleString("es-GT", { maximumFractionDigits: 2 });
  return sufijo ? `${texto} ${sufijo}` : texto;
}
