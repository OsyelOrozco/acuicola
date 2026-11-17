import { useCallback, useEffect, useState } from "react";
import { api } from "./cliente";

/** Carga datos de una ruta GET del backend. Si la ruta es null, no carga nada. */
export function useConsulta<T>(ruta: string | null) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(ruta !== null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (ruta === null) return;
    let vigente = true; // evita usar respuestas viejas si la ruta cambió mientras cargaba
    setCargando(true);
    setError("");
    api<T>(ruta)
      .then((respuesta) => {
        if (vigente) setDatos(respuesta);
      })
      .catch((e: unknown) => {
        if (vigente)
          setError(e instanceof Error ? e.message : "Error al cargar");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [ruta, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  return { datos, error, cargando, recargar };
}
