import { useEffect, useState } from "react";

export default function App() {
  const [estado, setEstado] = useState("Consultando backend...");

  useEffect(() => {
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) =>
        setEstado(`Backend OK · ${data.database.split(" on ")[0]}`),
      )
      .catch(() => setEstado("No se pudo conectar con el backend"));
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-teal-700">Acuícola</h1>
        <p className="mt-2 text-slate-600">
          React + TypeScript + Tailwind funcionando
        </p>
        <p className="mt-4 text-sm text-slate-500">{estado}</p>
      </div>
    </div>
  );
}
