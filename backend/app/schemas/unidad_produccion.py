from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.unidad_produccion import EstadoUnidad, TipoUnidad


class UnidadBase(BaseModel):
    model_config = ConfigDict(use_enum_values=True, str_strip_whitespace=True)

    nombre: str = Field(min_length=1, max_length=150)
    capacidad_maxima: float | None = Field(default=None, ge=0, le=99_999_999, description="m³")
    area: float | None = Field(default=None, ge=0, le=99_999_999, description="m²")
    profundidad: float | None = Field(default=None, ge=0, le=999_999, description="metros")
    descripcion: str | None = None
    fecha_construccion: date | None = None


class UnidadCrear(UnidadBase):
    tipo: TipoUnidad


class UnidadActualizar(UnidadBase):
    estado: EstadoUnidad


class UnidadLeer(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo: str
    nombre: str
    tipo: TipoUnidad
    estado: EstadoUnidad
    capacidad_maxima: float | None
    area: float | None
    profundidad: float | None
    descripcion: str | None
    fecha_construccion: date | None
    ultimo_mantenimiento: date | None
    creado_en: datetime
    actualizado_en: datetime