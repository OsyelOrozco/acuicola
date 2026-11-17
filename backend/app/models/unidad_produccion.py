from datetime import date, datetime
from enum import StrEnum

from sqlalchemy import CheckConstraint, Date, DateTime, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class TipoUnidad(StrEnum):
    TANQUE = "tanque"
    ESTANQUE = "estanque"
    JAULA = "jaula"
    SISTEMA_ESPECIALIZADO = "sistema_especializado"


class EstadoUnidad(StrEnum):
    ACTIVO = "activo"
    MANTENIMIENTO = "mantenimiento"
    INACTIVO = "inactivo"


def _valores(enum: type[StrEnum]) -> str:
    return ", ".join(f"'{e.value}'" for e in enum)


class UnidadProduccion(Base):
    __tablename__ = "unidades_produccion"
    __table_args__ = (
        CheckConstraint(f"tipo IN ({_valores(TipoUnidad)})", name="tipo"),
        CheckConstraint(f"estado IN ({_valores(EstadoUnidad)})", name="estado"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    codigo: Mapped[str] = mapped_column(String(10), unique=True)
    nombre: Mapped[str] = mapped_column(String(150))
    tipo: Mapped[str] = mapped_column(String(30), index=True)
    estado: Mapped[str] = mapped_column(String(20), default=EstadoUnidad.ACTIVO.value, index=True)
    capacidad_maxima: Mapped[float | None] = mapped_column(Numeric(10, 2, asdecimal=False))  # m³
    area: Mapped[float | None] = mapped_column(Numeric(10, 2, asdecimal=False))  # m²
    profundidad: Mapped[float | None] = mapped_column(Numeric(8, 2, asdecimal=False))  # metros
    descripcion: Mapped[str | None] = mapped_column(Text)
    fecha_construccion: Mapped[date | None] = mapped_column(Date)
    ultimo_mantenimiento: Mapped[date | None] = mapped_column(Date)  # lo llenará el módulo de mantenimientos
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    actualizado_en: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )