import { useAuth } from "../auth/contexto";

export default function Inicio() {
  const { usuario } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">
        Bienvenido, {usuario?.nombre}
      </h1>
      <p className="mt-2 text-slate-600">
        Rol: {usuario?.rol} · {usuario?.permisos.length} permisos
      </p>
    </div>
  );
}
