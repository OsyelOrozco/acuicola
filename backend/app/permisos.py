"""Catálogo de permisos del sistema.

Cada módulo tiene un nombre visible y las acciones que admite.
El código de cada permiso es "<modulo>.<accion>", por ejemplo "lotes.crear".
Para agregar un módulo: agrégalo aquí y corre `python -m app.seed`.
"""

CRUD = ("ver", "crear", "editar", "eliminar")
SOLO_VER = ("ver",)

NOMBRES_ACCION = {
    "ver": "Ver",
    "crear": "Crear",
    "editar": "Editar",
    "eliminar": "Eliminar",
}

MODULOS: dict[str, tuple[str, tuple[str, ...]]] = {
    # Administración
    "usuarios": ("Usuarios", CRUD),
    "roles": ("Roles y permisos", CRUD),
    # Producción
    "unidades": ("Unidades de producción", CRUD),
    "lotes": ("Lotes", CRUD),
    "seguimientos": ("Seguimientos", CRUD),
    "traslados": ("Traslados", CRUD),
    "mortalidad": ("Mortalidad", CRUD),
    "alimentacion": ("Alimentación", CRUD),
    "mantenimientos": ("Mantenimientos", CRUD),
    # Sanidad
    "sanidad": ("Sanidad", CRUD),
    "alertas": ("Alertas y acciones correctivas", CRUD),
    # Inventario y compras
    "inventario": ("Inventario", CRUD),
    "compras": ("Compras", CRUD),
    "proveedores": ("Proveedores", CRUD),
    # Comercial
    "clientes": ("Clientes", CRUD),
    "ventas": ("Ventas", CRUD),
    "cosechas": ("Cosechas", CRUD),
    # Consulta
    "reportes": ("Reportes", SOLO_VER),
    "bitacora": ("Bitácora", SOLO_VER),
}


def catalogo() -> list[tuple[str, str, str]]:
    """Devuelve (codigo, modulo, descripcion) de todos los permisos."""
    permisos = []
    for modulo, (nombre, acciones) in MODULOS.items():
        for accion in acciones:
            codigo = f"{modulo}.{accion}"
            descripcion = f"{NOMBRES_ACCION[accion]} {nombre.lower()}"
            permisos.append((codigo, modulo, descripcion))
    return permisos