const TOKEN_KEY = "token";

export function guardarToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function leerToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function borrarToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export class ErrorApi extends Error {
  status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}

type Opciones = {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  cuerpo?: unknown;
  formulario?: URLSearchParams;
};

export async function api<T>(
  ruta: string,
  opciones: Opciones = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = leerToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (opciones.formulario) {
    body = opciones.formulario;
  } else if (opciones.cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opciones.cuerpo);
  }

  const respuesta = await fetch(`/api${ruta}`, {
    method: opciones.metodo ?? "GET",
    headers,
    body,
  });

  // Token vencido o inválido: avisar a la app para que cierre la sesión
  if (respuesta.status === 401 && token) {
    borrarToken();
    window.dispatchEvent(new Event("sesion-expirada"));
  }

  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`;
    try {
      const datos = await respuesta.json();
      if (typeof datos.detail === "string") {
        mensaje = datos.detail;
      } else if (Array.isArray(datos.detail)) {
        mensaje = datos.detail.map((d: { msg: string }) => d.msg).join(". ");
      }
    } catch {
      // La respuesta no traía JSON; se queda el mensaje genérico
    }
    throw new ErrorApi(respuesta.status, mensaje);
  }

  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}
