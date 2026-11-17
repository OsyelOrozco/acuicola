import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api, borrarToken, guardarToken, leerToken } from "../api/cliente";
import { AuthContext } from "./contexto";
import type { Usuario } from "./contexto";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  // Solo hay que esperar si había un token guardado que verificar
  const [cargando, setCargando] = useState(() => leerToken() !== null);

  const cerrarSesion = useCallback(() => {
    borrarToken();
    setUsuario(null);
  }, []);

  // Al abrir la app: si hay token guardado, recuperar la sesión
  useEffect(() => {
    if (!leerToken()) return;
    api<Usuario>("/auth/me")
      .then(setUsuario)
      .catch(() => borrarToken())
      .finally(() => setCargando(false));
  }, []);

  // Si el backend responde 401 en cualquier momento, cerrar la sesión
  useEffect(() => {
    window.addEventListener("sesion-expirada", cerrarSesion);
    return () => window.removeEventListener("sesion-expirada", cerrarSesion);
  }, [cerrarSesion]);

  async function iniciarSesion(email: string, password: string) {
    const formulario = new URLSearchParams({ username: email, password });
    const { access_token } = await api<{ access_token: string }>(
      "/auth/login",
      {
        metodo: "POST",
        formulario,
      },
    );
    guardarToken(access_token);
    setUsuario(await api<Usuario>("/auth/me"));
  }

  function tienePermiso(codigo: string) {
    return usuario?.permisos.includes(codigo) ?? false;
  }

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, iniciarSesion, cerrarSesion, tienePermiso }}
    >
      {children}
    </AuthContext.Provider>
  );
}
