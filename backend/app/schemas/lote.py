from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.lote import EstadoLote


class UnidadResumen(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo: str
    nombre: str


class UnidadOpcion(UnidadResumen):
    """Unidad para el selector del formulario: indica si ya tiene un lote activo."""

    lote_activo: str | None = None


class LoteBase(BaseModel):
    model_config = ConfigDict(use_enum_values=True, str_strip_whitespace=True)

    especie: str = Field(min_length=2, max_length=100)
    cantidad_inicial: int = Field(gt=0, le=10_000_000)
    peso_promedio_inicial: float | None = Field(default=None, ge=0.011, le=0.99, description="kg")
    talla_promedio_inicial: float | None = Field(default=None, ge=0, le=999, description="cm")
    fecha_inicio: date
    unidad_produccion_id: int | None = None
    observaciones: str | None = None

    @field_validator("fecha_inicio")
    @classmethod
    def no_futura(cls, valor: date) -> date:
        if valor > date.today():
            raise ValueError("La fecha de inicio no puede ser futura")
        return valor


class LoteCrear(LoteBase):
    pass


class LoteActualizar(LoteBase):
    estado: EstadoLote


class LoteLeer(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo: str
    especie: str
    cantidad_inicial: int
    cantidad_actual: int
    peso_promedio_inicial: float | None
    talla_promedio_inicial: float | None
    fecha_inicio: date
    estado: EstadoLote
    observaciones: str | None
    unidad_produccion_id: int | None
    unidad: UnidadResumen | None
    biomasa_estimada_kg: float | None
    creado_en: datetime
    actualizado_en: datetime