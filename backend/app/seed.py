"""Carga los datos iniciales. Se puede correr varias veces sin duplicar nada.

Uso (desde backend/, con el .venv activo):
    python -m app.seed
"""

from getpass import getpass

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Permiso, Rol, Usuario
from app.permisos import catalogo
from app.seguridad import hashear_password


def sincronizar_permisos(db: Session) -> list[Permiso]:
    existentes = {p.codigo: p for p in db.scalars(select(Permiso))}
    nuevos = 0
    for codigo, modulo, descripcion in catalogo():
        permiso = existentes.get(codigo)
        if permiso is None:
            permiso = Permiso(codigo=codigo, modulo=modulo, descripcion=descripcion)
            db.add(permiso)
            existentes[codigo] = permiso
            nuevos += 1
        else:
            permiso.modulo = modulo
            permiso.descripcion = descripcion
    print(f"Permisos: {nuevos} nuevos, {len(existentes)} en total.")
    return list(existentes.values())


def asegurar_rol_admin(db: Session, permisos: list[Permiso]) -> Rol:
    rol = db.scalar(select(Rol).where(Rol.nombre == "admin"))
    if rol is None:
        rol = Rol(nombre="admin", descripcion="Acceso completo al sistema")
        db.add(rol)
        print("Rol 'admin' creado.")
    rol.permisos = permisos  # el admin siempre tiene todos los permisos
    db.flush()
    return rol


def pedir(texto: str) -> str:
    while True:
        valor = input(texto).strip()
        if valor:
            return valor
        print("  Este campo es obligatorio.")


def pedir_password() -> str:
    while True:
        password = getpass("Contraseña (no se ve al escribir): ")
        if len(password) < 8:
            print("  Debe tener al menos 8 caracteres.")
            continue
        if getpass("Repite la contraseña: ") != password:
            print("  No coinciden, intenta de nuevo.")
            continue
        return password


def asegurar_usuario_admin(db: Session, rol: Rol) -> None:
    if db.scalar(select(Usuario).where(Usuario.rol_id == rol.id)):
        print("Ya existe un usuario administrador.")
        return

    print("\nCrear el primer usuario administrador")
    nombre = pedir("Nombre: ")
    email = pedir("Email: ").lower()
    password = pedir_password()

    db.add(Usuario(nombre=nombre, email=email, password_hash=hashear_password(password), rol=rol))
    print(f"Usuario '{email}' creado con rol admin.")


def main() -> None:
    with SessionLocal() as db:
        permisos = sincronizar_permisos(db)
        rol = asegurar_rol_admin(db, permisos)
        asegurar_usuario_admin(db, rol)
        db.commit()
    print("Listo.")


if __name__ == "__main__":
    main()