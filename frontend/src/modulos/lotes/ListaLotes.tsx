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
import { fecha, numero } from "../../utilidades/formato";
import { ESTADOS_LOTE } from "./tipos";
import type { EstadoLote, Lote, UnidadResumen } from "./tipos";

const COLOR_ESTADO: Record<EstadoLote, "verde" | "azul" | "amarillo" | "gris"> =
  {
    activo: "verde",
    trasladado: "azul",
    cosechado: "amarillo",
    inactivo: "gris",
  };

export default function ListaLotes() {
  const { tienePermiso } = useAuth();
  const [buscar, setBuscar] = useState("");
  const [estado, setEstado] = useState("");
  const [unidadId, setUnidadId] = useState("");
  const [errorAccion, setErrorAccion] = useState("");

  const { datos: unidades } = useConsulta<UnidadResumen[]>(
    "/lotes/opciones/unidades",
  );

  const parametros = new URLSearchParams();
  if (buscar.trim()) parametros.set("buscar", buscar.trim());
  if (estado) parametros.set("estado", estado);
  if (unidadId) parametros.set("unidad_id", unidadId);
  const filtros = parametros.toString();

  const {
    datos: lotes,
    error,
    cargando,
    recargar,
  } = useConsulta<Lote[]>(`/lotes${filtros ? `?${filtros}` : ""}`);

  async function eliminar(lote: Lote) {
    if (!window.confirm(`¿Eliminar el lote ${lote.codigo}?`)) return;
    setErrorAccion("");
    try {
      await api(`/lotes/${lote.id}`, { metodo: "DELETE" });
      recargar();
    } catch (e) {
      setErrorAccion(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div>
      <Encabezado titulo="Lotes">
        {tienePermiso("lotes.crear") && (
          <BotonEnlace to="/lotes/nuevo">Nuevo lote</BotonEnlace>
        )}
      </Encabezado>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <input
          placeholder="Buscar por código o especie"
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
          className={CLASE_INPUT}
        />
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className={CLASE_INPUT}
        >
          <option value="">Todos los estados</option>
          {Object.entries(ESTADOS_LOTE).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
        <select
          value={unidadId}
          onChange={(e) => setUnidadId(e.target.value)}
          className={CLASE_INPUT}
        >
          <option value="">Todas las unidades</option>
          {unidades?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.codigo} - {u.nombre}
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
              <th className="px-4 py-3">Especie</th>
              <th className="px-4 py-3">Unidad</th>
              <th className="px-4 py-3">Inicio</th>
              <th className="px-4 py-3 text-right">Peces</th>
              <th className="px-4 py-3 text-right">Peso prom.</th>
              <th className="px-4 py-3 text-right">Biomasa</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cargando && !lotes && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  Cargando...
                </td>
              </tr>
            )}
            {lotes?.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  No hay lotes que coincidan.
                </td>
              </tr>
            )}
            {lotes?.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-slate-800">
                  {l.codigo}
                </td>
                <td className="px-4 py-3">{l.especie}</td>
                <td className="px-4 py-3">
                  {l.unidad ? l.unidad.codigo : "—"}
                </td>
                <td className="px-4 py-3">{fecha(l.fecha_inicio)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {numero(l.cantidad_actual)}
                  <span className="text-xs text-slate-400">
                    {" "}
                    / {numero(l.cantidad_inicial)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {numero(l.peso_promedio_inicial, "kg", 3)}
                </td>
                <td className="px-4 py-3 text-right">
                  {numero(l.biomasa_estimada_kg, "kg")}
                </td>
                <td className="px-4 py-3">
                  <Insignia color={COLOR_ESTADO[l.estado]}>
                    {ESTADOS_LOTE[l.estado]}
                  </Insignia>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {tienePermiso("lotes.editar") && (
                    <BotonEnlace
                      to={`/lotes/${l.id}/editar`}
                      variante="secundario"
                      tamano="chico"
                    >
                      Editar
                    </BotonEnlace>
                  )}
                  {tienePermiso("lotes.eliminar") && (
                    <Boton
                      variante="peligro"
                      tamano="chico"
                      className="ml-2"
                      onClick={() => eliminar(l)}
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
