import { useState } from "react";
import { api } from "../../api/cliente";
import { useConsulta } from "../../api/useConsulta";
import { useAuth } from "../../auth/contexto";
import { CLASE_INPUT } from "../../componentes/estilos";
import {
  Boton,
  BotonEnlace,
  Encabezado,
  Insignia,
  MensajeError,
} from "../../componentes/ui";
import { numero } from "../../utilidades/formato";
import { ESTADOS, TIPOS } from "./tipos";
import type { EstadoUnidad, Unidad } from "./tipos";

const COLOR_ESTADO: Record<EstadoUnidad, "verde" | "amarillo" | "gris"> = {
  activo: "verde",
  mantenimiento: "amarillo",
  inactivo: "gris",
};

export default function ListaUnidades() {
  const { tienePermiso } = useAuth();
  const [buscar, setBuscar] = useState("");
  const [tipo, setTipo] = useState("");
  const [estado, setEstado] = useState("");
  const [errorAccion, setErrorAccion] = useState("");

  const parametros = new URLSearchParams();
  if (buscar.trim()) parametros.set("buscar", buscar.trim());
  if (tipo) parametros.set("tipo", tipo);
  if (estado) parametros.set("estado", estado);
  const filtros = parametros.toString();

  const {
    datos: unidades,
    error,
    cargando,
    recargar,
  } = useConsulta<Unidad[]>(`/unidades${filtros ? `?${filtros}` : ""}`);

  async function eliminar(unidad: Unidad) {
    if (
      !window.confirm(
        `¿Eliminar la unidad ${unidad.codigo} - ${unidad.nombre}?`,
      )
    )
      return;
    setErrorAccion("");
    try {
      await api(`/unidades/${unidad.id}`, { metodo: "DELETE" });
      recargar();
    } catch (e) {
      setErrorAccion(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div>
      <Encabezado titulo="Unidades de producción">
        {tienePermiso("unidades.crear") && (
          <BotonEnlace to="/unidades/nueva">Nueva unidad</BotonEnlace>
        )}
      </Encabezado>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <input
          placeholder="Buscar por código o nombre"
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
          className={CLASE_INPUT}
        />
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          className={CLASE_INPUT}
        >
          <option value="">Todos los tipos</option>
          {Object.entries(TIPOS).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className={CLASE_INPUT}
        >
          <option value="">Todos los estados</option>
          {Object.entries(ESTADOS).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </div>

      <MensajeError mensaje={error || errorAccion} />

      <div className="mt-3 overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3 text-right">Capacidad</th>
              <th className="px-4 py-3 text-right">Área</th>
              <th className="px-4 py-3 text-right">Profundidad</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cargando && !unidades && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  Cargando...
                </td>
              </tr>
            )}
            {unidades?.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  No hay unidades que coincidan.
                </td>
              </tr>
            )}
            {unidades?.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono font-medium text-slate-800">
                  {u.codigo}
                </td>
                <td className="px-4 py-3">{u.nombre}</td>
                <td className="px-4 py-3">{TIPOS[u.tipo]}</td>
                <td className="px-4 py-3 text-right">
                  {numero(u.capacidad_maxima, "m³")}
                </td>
                <td className="px-4 py-3 text-right">{numero(u.area, "m²")}</td>
                <td className="px-4 py-3 text-right">
                  {numero(u.profundidad, "m")}
                </td>
                <td className="px-4 py-3">
                  <Insignia color={COLOR_ESTADO[u.estado]}>
                    {ESTADOS[u.estado]}
                  </Insignia>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {tienePermiso("unidades.editar") && (
                    <BotonEnlace
                      to={`/unidades/${u.id}/editar`}
                      variante="secundario"
                      tamano="chico"
                    >
                      Editar
                    </BotonEnlace>
                  )}
                  {tienePermiso("unidades.eliminar") && (
                    <Boton
                      variante="peligro"
                      tamano="chico"
                      className="ml-2"
                      onClick={() => eliminar(u)}
                    >
                      Eliminar
                    </Boton>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
