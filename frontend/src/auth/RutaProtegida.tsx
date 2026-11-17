import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./contexto";

export default function RutaProtegida({ permiso }: { permiso?: string }) {
  const { usuario, cargando, tienePermiso } = useAuth();
  const ubicacion = useLocation();

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Cargando...
      </div>
    );
  }

  if (!usuario) {
    return (
      <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
    );
  }

  if (permiso && !tienePermiso(permiso)) {
    return (
      <div className="p-8 text-red-600">
        No tienes permiso para ver esta sección.
      </div>
    );
  }

  return <Outlet />;
}
