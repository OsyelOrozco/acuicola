import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../../api/cliente";
import { useConsulta } from "../../api/useConsulta";
import { CLASE_INPUT } from "../../componentes/estilos";
import {
  Boton,
  BotonEnlace,
  Campo,
  Encabezado,
  MensajeError,
} from "../../componentes/ui";
import {
  hoyISO,
  numero,
  numeroONulo,
  textoONulo,
} from "../../utilidades/formato";
import { ESPECIES_SUGERIDAS, ESTADOS_LOTE } from "./tipos";
import type { EstadoLote, Lote, UnidadOpcion } from "./tipos";

type Formulario = {
  especie: string;
  fecha_inicio: string;
  cantidad_inicial: string;
  peso_promedio_inicial: string;
  talla_promedio_inicial: string;
  unidad_produccion_id: string; // "" = sin unidad asignada
  estado: EstadoLote;
  observaciones: string;
};

function formularioNuevo(): Formulario {
  return {
    especie: "",
    fecha_inicio: hoyISO(),
    cantidad_inicial: "",
    peso_promedio_inicial: "",
    talla_promedio_inicial: "",
    unidad_produccion_id: "",
    estado: "activo",
    observaciones: "",
  };
}

function desdeLote(l: Lote): Formulario {
  return {
    especie: l.especie,
    fecha_inicio: l.fecha_inicio,
    cantidad_inicial: String(l.cantidad_inicial),
    peso_promedio_inicial: l.peso_promedio_inicial?.toString() ?? "",
    talla_promedio_inicial: l.talla_promedio_inicial?.toString() ?? "",
    unidad_produccion_id: l.unidad_produccion_id?.toString() ?? "",
    estado: l.estado,
    observaciones: l.observaciones ?? "",
  };
}

/** Si la ruta trae :id, primero carga el lote y luego muestra el formulario ya lleno. */
export default function FormularioLote() {
  const { id } = useParams();
  const { datos: lote, error } = useConsulta<Lote>(id ? `/lotes/${id}` : null);

  if (id && !lote) {
    return error ? (
      <MensajeError mensaje={error} />
    ) : (
      <p className="text-slate-500">Cargando...</p>
    );
  }
  return <FormularioDatos lote={lote ?? undefined} />;
}

function FormularioDatos({ lote }: { lote?: Lote }) {
  const navegar = useNavigate();
  const [form, setForm] = useState<Formulario>(() =>
    lote ? desdeLote(lote) : formularioNuevo(),
  );
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Unidades activas; al editar, se agrega la unidad actual del lote aunque ya no esté activa
  const { datos: unidadesActivas } = useConsulta<UnidadOpcion[]>(
    "/lotes/opciones/unidades",
  );
  const opcionesUnidad: UnidadOpcion[] = [...(unidadesActivas ?? [])];
  const unidadActual = lote?.unidad;
  if (unidadActual && !opcionesUnidad.some((u) => u.id === unidadActual.id)) {
    opcionesUnidad.unshift({ ...unidadActual, lote_activo: null });
  }

  // Al crear: vista previa del código según especie y fecha
  const puedePrevisualizar =
    !lote && form.especie.trim().length >= 2 && form.fecha_inicio !== "";
  const { datos: siguiente } = useConsulta<{ codigo: string }>(
    puedePrevisualizar
      ? `/lotes/siguiente-codigo?${new URLSearchParams({
          especie: form.especie.trim(),
          fecha_inicio: form.fecha_inicio,
        })}`
      : null,
  );

  function cambiar<K extends keyof Formulario>(campo: K, valor: Formulario[K]) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setGuardando(true);

    const cuerpo = {
      especie: form.especie.trim(),
      fecha_inicio: form.fecha_inicio,
      cantidad_inicial: Number(form.cantidad_inicial),
      peso_promedio_inicial: numeroONulo(form.peso_promedio_inicial),
      talla_promedio_inicial: numeroONulo(form.talla_promedio_inicial),
      unidad_produccion_id: form.unidad_produccion_id
        ? Number(form.unidad_produccion_id)
        : null,
      observaciones: textoONulo(form.observaciones),
    };

    try {
      if (lote) {
        await api(`/lotes/${lote.id}`, {
          metodo: "PUT",
          cuerpo: { ...cuerpo, estado: form.estado },
        });
      } else {
        await api("/lotes", { metodo: "POST", cuerpo });
      }
      navegar("/lotes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <Encabezado titulo={lote ? `Editar ${lote.codigo}` : "Nuevo lote"} />

      <form
        onSubmit={guardar}
        className="space-y-5 rounded-xl bg-white p-6 shadow"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            etiqueta="Especie"
            ayuda={
              puedePrevisualizar && siguiente
                ? `Código que recibirá: ${siguiente.codigo}`
                : lote
                  ? "Cambiar la especie no cambia el código del lote"
                  : "Ej.: Tilapia, Trucha, Carpa"
            }
          >
            <input
              required
              minLength={2}
              maxLength={100}
              list="especies"
              value={form.especie}
              onChange={(e) => cambiar("especie", e.target.value)}
              className={CLASE_INPUT}
            />
            <datalist id="especies">
              {ESPECIES_SUGERIDAS.map((especie) => (
                <option key={especie} value={especie} />
              ))}
            </datalist>
          </Campo>

          <Campo etiqueta="Fecha de inicio">
            <input
              type="date"
              required
              max={hoyISO()}
              value={form.fecha_inicio}
              onChange={(e) => cambiar("fecha_inicio", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo
            etiqueta="Cantidad inicial (peces)"
            ayuda={
              lote
                ? `Actual: ${numero(lote.cantidad_actual)} peces. Si corriges la inicial, la actual se ajusta por la diferencia.`
                : undefined
            }
          >
            <input
              type="number"
              required
              min="1"
              step="1"
              value={form.cantidad_inicial}
              onChange={(e) => cambiar("cantidad_inicial", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo
            etiqueta="Peso promedio inicial (kg)"
            ayuda="Entre 0.011 y 0.99 kg (11 a 990 g)"
          >
            <input
              type="number"
              min="0.011"
              max="0.99"
              step="0.001"
              value={form.peso_promedio_inicial}
              onChange={(e) => cambiar("peso_promedio_inicial", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo etiqueta="Talla promedio inicial (cm)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.talla_promedio_inicial}
              onChange={(e) =>
                cambiar("talla_promedio_inicial", e.target.value)
              }
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo
            etiqueta="Unidad de producción"
            ayuda="Solo unidades activas. Las que ya tienen un lote activo no se pueden elegir."
          >
            <select
              value={form.unidad_produccion_id}
              onChange={(e) => cambiar("unidad_produccion_id", e.target.value)}
              className={CLASE_INPUT}
            >
              <option value="">Sin asignar</option>
              {opcionesUnidad.map((u) => {
                const ocupadaPorOtro =
                  u.lote_activo !== null && u.lote_activo !== lote?.codigo;
                return (
                  <option key={u.id} value={u.id} disabled={ocupadaPorOtro}>
                    {u.codigo} - {u.nombre}
                    {ocupadaPorOtro ? ` (ocupada: ${u.lote_activo})` : ""}
                  </option>
                );
              })}
            </select>
          </Campo>

          {lote && (
            <Campo etiqueta="Estado">
              <select
                value={form.estado}
                onChange={(e) =>
                  cambiar("estado", e.target.value as EstadoLote)
                }
                className={CLASE_INPUT}
              >
                {Object.entries(ESTADOS_LOTE).map(([valor, texto]) => (
                  <option key={valor} value={valor}>
                    {texto}
                  </option>
                ))}
              </select>
            </Campo>
          )}
        </div>

        <Campo etiqueta="Observaciones">
          <textarea
            rows={3}
            value={form.observaciones}
            onChange={(e) => cambiar("observaciones", e.target.value)}
            className={CLASE_INPUT}
          />
        </Campo>

        <MensajeError mensaje={error} />

        <div className="flex justify-end gap-2">
          <BotonEnlace to="/lotes" variante="secundario">
            Cancelar
          </BotonEnlace>
          <Boton type="submit" disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar"}
          </Boton>
        </div>
      </form>
    </div>
  );
}
