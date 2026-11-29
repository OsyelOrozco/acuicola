from datetime import date, datetime
from enum import StrEnum

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.unidad_produccion import UnidadProduccion


class EstadoLote(StrEnum):
    ACTIVO = "activo"
    TRASLADADO = "trasladado"
    COSECHADO = "cosechado"
    INACTIVO = "inactivo"


def _valores(enum: type[StrEnum]) -> str:
    return ", ".join(f"'{e.value}'" for e in enum)


class Lote(Base):
    __tablename__ = "lotes"
    __table_args__ = (
        CheckConstraint(f"estado IN ({_valores(EstadoLote)})", name="estado"),
        CheckConstraint("cantidad_inicial > 0", name="cantidad_inicial_positiva"),
        CheckConstraint("cantidad_actual >= 0", name="cantidad_actual_no_negativa"),
        # Una unidad solo puede tener un lote activo a la vez (los lotes sin unidad no cuentan)
        Index(
            "uq_lotes_unidad_activa",
            "unidad_produccion_id",
            unique=True,
            postgresql_where=text(f"estado = '{EstadoLote.ACTIVO.value}'"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    codigo: Mapped[str] = mapped_column(String(20), unique=True)
    especie: Mapped[str] = mapped_column(String(100))
    cantidad_inicial: Mapped[int]
    cantidad_actual: Mapped[int]
    peso_promedio_inicial: Mapped[float | None] = mapped_column(Numeric(8, 3, asdecimal=False))  # kg
    talla_promedio_inicial: Mapped[float | None] = mapped_column(Numeric(8, 2, asdecimal=False))  # cm
    fecha_inicio: Mapped[date] = mapped_column(Date, index=True)
    unidad_produccion_id: Mapped[int | None] = mapped_column(
        ForeignKey("unidades_produccion.id", ondelete="RESTRICT"), index=True
    )
    estado: Mapped[str] = mapped_column(String(20), default=EstadoLote.ACTIVO.value, index=True)
    observaciones: Mapped[str | None] = mapped_column(Text)
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    actualizado_en: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    unidad: Mapped[UnidadProduccion | None] = relationship()

    @property
    def biomasa_estimada_kg(self) -> float | None:
        """Peso promedio × peces vivos. Cuando existan seguimientos, usará el último pesaje."""
        if self.peso_promedio_inicial is None:
            return None
        return round(self.peso_promedio_inicial * self.cantidad_actual, 2)