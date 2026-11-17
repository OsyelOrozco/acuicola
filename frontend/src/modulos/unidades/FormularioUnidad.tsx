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
import { ESTADOS, TIPOS } from "./tipos";
import type { EstadoUnidad, TipoUnidad, Unidad } from "./tipos";

type Formulario = {
  nombre: string;
  tipo: TipoUnidad;
  estado: EstadoUnidad;
  capacidad_maxima: string;
  area: string;
  profundidad: string;
  fecha_construccion: string;
  descripcion: string;
};

const VACIO: Formulario = {
  nombre: "",
  tipo: "tanque",
  estado: "activo",
  capacidad_maxima: "",
  area: "",
  profundidad: "",
  fecha_construccion: "",
  descripcion: "",
};

function desdeUnidad(u: Unidad): Formulario {
  return {
    nombre: u.nombre,
    tipo: u.tipo,
    estado: u.estado,
    capacidad_maxima: u.capacidad_maxima?.toString() ?? "",
    area: u.area?.toString() ?? "",
    profundidad: u.profundidad?.toString() ?? "",
    fecha_construccion: u.fecha_construccion ?? "",
    descripcion: u.descripcion ?? "",
  };
}

const numeroONulo = (texto: string) =>
  texto.trim() === "" ? null : Number(texto);
const textoONulo = (texto: string) =>
  texto.trim() === "" ? null : texto.trim();

/** Si la ruta trae :id, primero carga la unidad y luego muestra el formulario ya lleno. */
export default function FormularioUnidad() {
  const { id } = useParams();
  const { datos: unidad, error } = useConsulta<Unidad>(
    id ? `/unidades/${id}` : null,
  );

  if (id && !unidad) {
    return error ? (
      <MensajeError mensaje={error} />
    ) : (
      <p className="text-slate-500">Cargando...</p>
    );
  }
  return <FormularioDatos unidad={unidad ?? undefined} />;
}

function FormularioDatos({ unidad }: { unidad?: Unidad }) {
  const navegar = useNavigate();
  const [form, setForm] = useState<Formulario>(() =>
    unidad ? desdeUnidad(unidad) : VACIO,
  );
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Al crear: muestra qué código va a recibir según el tipo elegido
  const { datos: siguiente } = useConsulta<{ codigo: string }>(
    unidad ? null : `/unidades/siguiente-codigo/${form.tipo}`,
  );

  function cambiar<K extends keyof Formulario>(campo: K, valor: Formulario[K]) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setGuardando(true);

    const comun = {
      nombre: form.nombre.trim(),
      capacidad_maxima: numeroONulo(form.capacidad_maxima),
      area: numeroONulo(form.area),
      profundidad: numeroONulo(form.profundidad),
      fecha_construccion: form.fecha_construccion || null,
      descripcion: textoONulo(form.descripcion),
    };

    try {
      if (unidad) {
        await api(`/unidades/${unidad.id}`, {
          metodo: "PUT",
          cuerpo: { ...comun, estado: form.estado },
        });
      } else {
        await api("/unidades", {
          metodo: "POST",
          cuerpo: { ...comun, tipo: form.tipo },
        });
      }
      navegar("/unidades");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <Encabezado
        titulo={
          unidad ? `Editar ${unidad.codigo}` : "Nueva unidad de producción"
        }
      />

      <form
        onSubmit={guardar}
        className="space-y-5 rounded-xl bg-white p-6 shadow"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Nombre">
            <input
              required
              maxLength={150}
              value={form.nombre}
              onChange={(e) => cambiar("nombre", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          {unidad ? (
            <Campo
              etiqueta="Estado"
              ayuda={`Tipo: ${TIPOS[unidad.tipo]} (no se puede cambiar)`}
            >
              <select
                value={form.estado}
                onChange={(e) =>
                  cambiar("estado", e.target.value as EstadoUnidad)
                }
                className={CLASE_INPUT}
              >
                {Object.entries(ESTADOS).map(([valor, texto]) => (
                  <option key={valor} value={valor}>
                    {texto}
                  </option>
                ))}
              </select>
            </Campo>
          ) : (
            <Campo
              etiqueta="Tipo"
              ayuda={
                siguiente
                  ? `Código que recibirá: ${siguiente.codigo}`
                  : undefined
              }
            >
              <select
                value={form.tipo}
                onChange={(e) => cambiar("tipo", e.target.value as TipoUnidad)}
                className={CLASE_INPUT}
              >
                {Object.entries(TIPOS).map(([valor, texto]) => (
                  <option key={valor} value={valor}>
                    {texto}
                  </option>
                ))}
              </select>
            </Campo>
          )}

          <Campo etiqueta="Capacidad máxima (m³)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.capacidad_maxima}
              onChange={(e) => cambiar("capacidad_maxima", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo etiqueta="Área (m²)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.area}
              onChange={(e) => cambiar("area", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo etiqueta="Profundidad (m)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.profundidad}
              onChange={(e) => cambiar("profundidad", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>

          <Campo etiqueta="Fecha de construcción">
            <input
              type="date"
              value={form.fecha_construccion}
              onChange={(e) => cambiar("fecha_construccion", e.target.value)}
              className={CLASE_INPUT}
            />
          </Campo>
        </div>

        <Campo etiqueta="Descripción">
          <textarea
            rows={3}
            value={form.descripcion}
            onChange={(e) => cambiar("descripcion", e.target.value)}
            className={CLASE_INPUT}
          />
        </Campo>

        <MensajeError mensaje={error} />

        <div className="flex justify-end gap-2">
          <BotonEnlace to="/unidades" variante="secundario">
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
