import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./auth/AuthProvider";
import RutaProtegida from "./auth/RutaProtegida";
import LayoutPrincipal from "./layouts/LayoutPrincipal";
import FormularioLote from "./modulos/lotes/FormularioLote";
import ListaLotes from "./modulos/lotes/ListaLotes";
import FormularioUnidad from "./modulos/unidades/FormularioUnidad";
import ListaUnidades from "./modulos/unidades/ListaUnidades";
import EnConstruccion from "./pages/EnConstruccion";
import Inicio from "./pages/Inicio";
import Login from "./pages/Login";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RutaProtegida />}>
            <Route element={<LayoutPrincipal />}>
              <Route index element={<Inicio />} />

              {/* Unidades de producción */}
              <Route element={<RutaProtegida permiso="unidades.ver" />}>
                <Route path="unidades" element={<ListaUnidades />} />
              </Route>
              <Route element={<RutaProtegida permiso="unidades.crear" />}>
                <Route path="unidades/nueva" element={<FormularioUnidad />} />
              </Route>
              <Route element={<RutaProtegida permiso="unidades.editar" />}>
                <Route
                  path="unidades/:id/editar"
                  element={<FormularioUnidad />}
                />
              </Route>

              {/* Lotes */}
              <Route element={<RutaProtegida permiso="lotes.ver" />}>
                <Route path="lotes" element={<ListaLotes />} />
              </Route>
              <Route element={<RutaProtegida permiso="lotes.crear" />}>
                <Route path="lotes/nuevo" element={<FormularioLote />} />
              </Route>
              <Route element={<RutaProtegida permiso="lotes.editar" />}>
                <Route path="lotes/:id/editar" element={<FormularioLote />} />
              </Route>

              <Route path="*" element={<EnConstruccion />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
