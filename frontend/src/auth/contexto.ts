import { createContext, useContext } from "react";

export type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  permisos: string[];
};

export type AuthContextType = {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (email: string, password: string) => Promise<void>;
  cerrarSesion: () => void;
  tienePermiso: (codigo: string) => boolean;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth(): AuthContextType {
  const contexto = useContext(AuthContext);
  if (!contexto)
    throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}
