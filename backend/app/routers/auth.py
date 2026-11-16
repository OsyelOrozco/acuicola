from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import get_usuario_actual, permisos_de
from app.models import Usuario
from app.schemas.auth import Token, UsuarioActual
from app.seguridad import crear_token, verificar_password

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    email = form.username.strip().lower()
    usuario = db.scalar(select(Usuario).where(Usuario.email == email))
    if usuario is None or not verificar_password(form.password, usuario.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email o contraseña incorrectos")
    if not usuario.activo or not usuario.rol.activo:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Usuario inactivo")
    return Token(access_token=crear_token(usuario.id))


@router.get("/me", response_model=UsuarioActual)
def yo(usuario: Usuario = Depends(get_usuario_actual)):
    return UsuarioActual(
        id=usuario.id,
        nombre=usuario.nombre,
        email=usuario.email,
        rol=usuario.rol.nombre,
        permisos=sorted(permisos_de(usuario)),
    )