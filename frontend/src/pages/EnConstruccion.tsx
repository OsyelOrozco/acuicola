import { useLocation } from "react-router";

export default function EnConstruccion() {
  const { pathname } = useLocation();

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="text-lg font-medium text-slate-700">
        Módulo en construcción
      </p>
      <p className="mt-1 text-sm text-slate-500">{pathname}</p>
    </div>
  );
}
