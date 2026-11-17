import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";

type Variante = "primario" | "secundario" | "peligro";
type Tamano = "normal" | "chico";

const CLASES_VARIANTE: Record<Variante, string> = {
  primario: "bg-teal-700 text-white hover:bg-teal-800",
  secundario:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
  peligro: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

const CLASES_TAMANO: Record<Tamano, string> = {
  normal: "px-4 py-2 text-sm",
  chico: "px-3 py-1 text-xs",
};

function clasesBoton(variante: Variante, tamano: Tamano, extra: string) {
  return `inline-flex items-center justify-center rounded-md font-medium disabled:opacity-60 ${CLASES_VARIANTE[variante]} ${CLASES_TAMANO[tamano]} ${extra}`;
}

type PropsBoton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  tamano?: Tamano;
};

export function Boton({
  variante = "primario",
  tamano = "normal",
  className = "",
  type = "button",
  ...props
}: PropsBoton) {
  return (
    <button
      type={type}
      className={clasesBoton(variante, tamano, className)}
      {...props}
    />
  );
}

type PropsEnlace = {
  to: string;
  children: ReactNode;
  variante?: Variante;
  tamano?: Tamano;
  className?: string;
};

export function BotonEnlace({
  to,
  children,
  variante = "primario",
  tamano = "normal",
  className = "",
}: PropsEnlace) {
  return (
    <Link to={to} className={clasesBoton(variante, tamano, className)}>
      {children}
    </Link>
  );
}

export function Encabezado({
  titulo,
  children,
}: {
  titulo: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold text-slate-800">{titulo}</h1>
      <div className="flex gap-2">{children}</div>
    </div>
  );
}

export function Campo({
  etiqueta,
  ayuda,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {etiqueta}
      <span className="mt-1 block">{children}</span>
      {ayuda && (
        <span className="mt-1 block text-xs font-normal text-slate-500">
          {ayuda}
        </span>
      )}
    </label>
  );
}

export function MensajeError({ mensaje }: { mensaje: string }) {
  if (!mensaje) return null;
  return (
    <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {mensaje}
    </p>
  );
}

type ColorInsignia = "verde" | "amarillo" | "gris" | "rojo" | "azul";

const CLASES_INSIGNIA: Record<ColorInsignia, string> = {
  verde: "bg-green-100 text-green-800",
  amarillo: "bg-amber-100 text-amber-800",
  gris: "bg-slate-200 text-slate-700",
  rojo: "bg-red-100 text-red-800",
  azul: "bg-sky-100 text-sky-800",
};

export function Insignia({
  color = "gris",
  children,
}: {
  color?: ColorInsignia;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${CLASES_INSIGNIA[color]}`}
    >
      {children}
    </span>
  );
}
