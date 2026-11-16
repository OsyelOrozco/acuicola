from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from app.config import settings

_hasher = PasswordHash.recommended()


def hashear_password(password: str) -> str:
    return _hasher.hash(password)


def verificar_password(password: str, password_hash: str) -> bool:
    return _hasher.verify(password, password_hash)


def crear_token(usuario_id: int) -> str:
    expira = datetime.now(timezone.utc) + timedelta(minutes=settings.token_minutos)
    datos = {"sub": str(usuario_id), "exp": expira}
    return jwt.encode(datos, settings.secret_key, algorithm=settings.jwt_algoritmo)


def leer_token(token: str) -> int | None:
    """Devuelve el id del usuario si el token es válido y no ha expirado; si no, None."""
    try:
        datos = jwt.decode(token, settings.secret_key, algorithms=[settings.jwt_algoritmo])
        return int(datos["sub"])
    except (jwt.InvalidTokenError, KeyError, ValueError):
        return None