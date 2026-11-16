from collections.abc import Callable

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Rol, Usuario
from app.seguridad import leer_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def _no_autenticado() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Sesión inválida o expirada",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_usuario_actual(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> Usuario:
    usuario_id = leer_token(token)
    if usuario_id is None:
        raise _no_autenticado()

    usuario = db.scalar(
        select(Usuario)
        .where(Usuario.id == usuario_id)
        .options(selectinload(Usuario.rol).selectinload(Rol.permisos))
    )
    if usuario is None or not usuario.activo or not usuario.rol.activo:
        raise _no_autenticado()
    return usuario


def permisos_de(usuario: Usuario) -> set[str]:
    return {p.codigo for p in usuario.rol.permisos}


def requiere_permiso(codigo: str) -> Callable[..., Usuario]:
    """Uso en un endpoint: usuario: Usuario = Depends(requiere_permiso("lotes.ver"))"""

    def verificar(usuario: Usuario = Depends(get_usuario_actual)) -> Usuario:
        if codigo not in permisos_de(usuario):
            raise HTTPException(status.HTTP_403_FORBIDDEN, f"No tienes permiso: {codigo}")
        return usuario

    return verificar