import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./auth/AuthProvider";
import RutaProtegida from "./auth/RutaProtegida";
import LayoutPrincipal from "./layouts/LayoutPrincipal";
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
              {/* Aquí iremos agregando cada módulo terminado */}
              <Route path="*" element={<EnConstruccion />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
