export type ItemMenu = { etiqueta: string; ruta: string; permiso: string };
export type SeccionMenu = { titulo: string; items: ItemMenu[] };

export const MENU: SeccionMenu[] = [
  {
    titulo: "Producción",
    items: [
      {
        etiqueta: "Unidades de producción",
        ruta: "/unidades",
        permiso: "unidades.ver",
      },
      { etiqueta: "Lotes", ruta: "/lotes", permiso: "lotes.ver" },
      {
        etiqueta: "Seguimientos",
        ruta: "/seguimientos",
        permiso: "seguimientos.ver",
      },
      { etiqueta: "Traslados", ruta: "/traslados", permiso: "traslados.ver" },
      {
        etiqueta: "Mortalidad",
        ruta: "/mortalidad",
        permiso: "mortalidad.ver",
      },
      {
        etiqueta: "Alimentación",
        ruta: "/alimentacion",
        permiso: "alimentacion.ver",
      },
      {
        etiqueta: "Mantenimientos",
        ruta: "/mantenimientos",
        permiso: "mantenimientos.ver",
      },
    ],
  },
  {
    titulo: "Sanidad",
    items: [
      { etiqueta: "Sanidad", ruta: "/sanidad", permiso: "sanidad.ver" },
      { etiqueta: "Alertas", ruta: "/alertas", permiso: "alertas.ver" },
    ],
  },
  {
    titulo: "Inventario",
    items: [
      {
        etiqueta: "Inventario",
        ruta: "/inventario",
        permiso: "inventario.ver",
      },
      { etiqueta: "Compras", ruta: "/compras", permiso: "compras.ver" },
      {
        etiqueta: "Proveedores",
        ruta: "/proveedores",
        permiso: "proveedores.ver",
      },
    ],
  },
  {
    titulo: "Comercial",
    items: [
      { etiqueta: "Clientes", ruta: "/clientes", permiso: "clientes.ver" },
      { etiqueta: "Ventas", ruta: "/ventas", permiso: "ventas.ver" },
      { etiqueta: "Cosechas", ruta: "/cosechas", permiso: "cosechas.ver" },
    ],
  },
  {
    titulo: "Administración",
    items: [
      { etiqueta: "Usuarios", ruta: "/usuarios", permiso: "usuarios.ver" },
      { etiqueta: "Roles", ruta: "/roles", permiso: "roles.ver" },
      { etiqueta: "Reportes", ruta: "/reportes", permiso: "reportes.ver" },
      { etiqueta: "Bitácora", ruta: "/bitacora", permiso: "bitacora.ver" },
    ],
  },
];
