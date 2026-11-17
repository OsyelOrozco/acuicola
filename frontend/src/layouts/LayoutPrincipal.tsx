import { NavLink, Outlet } from "react-router";
import { useAuth } from "../auth/contexto";
import { MENU } from "../menu";

function claseEnlace({ isActive }: { isActive: boolean }) {
  return `block rounded-md px-3 py-2 text-sm ${
    isActive
      ? "bg-teal-900 font-medium text-white"
      : "text-teal-100 hover:bg-teal-700"
  }`;
}

export default function LayoutPrincipal() {
  const { usuario, cerrarSesion, tienePermiso } = useAuth();

  // Solo se muestran los módulos para los que el usuario tiene permiso de ver
  const secciones = MENU.map((seccion) => ({
    ...seccion,
    items: seccion.items.filter((item) => tienePermiso(item.permiso)),
  })).filter((seccion) => seccion.items.length > 0);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="sticky top-0 h-screen w-64 shrink-0 overflow-y-auto bg-teal-800 text-teal-50">
        <div className="px-6 py-5 text-xl font-bold">Acuícola</div>
        <nav className="space-y-6 px-3 pb-6">
          <NavLink to="/" end className={claseEnlace}>
            Inicio
          </NavLink>
          {secciones.map((seccion) => (
            <div key={seccion.titulo}>
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-teal-300">
                {seccion.titulo}
              </p>
              {seccion.items.map((item) => (
                <NavLink key={item.ruta} to={item.ruta} className={claseEnlace}>
                  {item.etiqueta}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end gap-4 border-b border-slate-200 bg-white px-6 py-3">
          <div className="text-right text-sm">
            <p className="font-medium text-slate-800">{usuario?.nombre}</p>
            <p className="text-slate-500">{usuario?.rol}</p>
          </div>
          <button
            onClick={cerrarSesion}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cerrar sesión
          </button>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
