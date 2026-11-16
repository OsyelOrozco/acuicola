from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UsuarioActual(BaseModel):
    id: int
    nombre: str
    email: str
    rol: str
    permisos: list[str]