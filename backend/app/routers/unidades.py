from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import requiere_permiso
from app.models import EstadoUnidad, TipoUnidad, UnidadProduccion
from app.schemas.unidad_produccion import UnidadActualizar, UnidadCrear, UnidadLeer

router = APIRouter(prefix="/unidades", tags=["Unidades de producción"])

PREFIJOS = {
    TipoUnidad.TANQUE: "TQ",
    TipoUnidad.ESTANQUE: "ES",
    TipoUnidad.JAULA: "JL",
    TipoUnidad.SISTEMA_ESPECIALIZADO: "SE",
}


def siguiente_codigo(db: Session, tipo: str) -> str:
    """Busca el número más alto usado con ese prefijo y le suma 1 (TQ001, TQ002...)."""
    prefijo = PREFIJOS[TipoUnidad(tipo)]
    codigos = db.scalars(
        select(UnidadProduccion.codigo).where(UnidadProduccion.codigo.startswith(prefijo))
    ).all()
    numeros = [int(c[len(prefijo):]) for c in codigos if c[len(prefijo):].isdigit()]
    return f"{prefijo}{max(numeros, default=0) + 1:03d}"


def obtener_o_404(db: Session, unidad_id: int) -> UnidadProduccion:
    unidad = db.get(UnidadProduccion, unidad_id)
    if unidad is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unidad de producción no encontrada")
    return unidad


@router.get(
    "",
    response_model=list[UnidadLeer],
    dependencies=[Depends(requiere_permiso("unidades.ver"))],
)
def listar(
    buscar: str | None = None,
    tipo: TipoUnidad | None = None,
    estado: EstadoUnidad | None = None,
    db: Session = Depends(get_db),
):
    consulta = select(UnidadProduccion).order_by(UnidadProduccion.codigo)
    if buscar:
        patron = f"%{buscar.strip()}%"
        consulta = consulta.where(
            or_(UnidadProduccion.nombre.ilike(patron), UnidadProduccion.codigo.ilike(patron))
        )
    if tipo:
        consulta = consulta.where(UnidadProduccion.tipo == tipo.value)
    if estado:
        consulta = consulta.where(UnidadProduccion.estado == estado.value)
    return db.scalars(consulta).all()


@router.get(
    "/siguiente-codigo/{tipo}",
    dependencies=[Depends(requiere_permiso("unidades.crear"))],
)
def ver_siguiente_codigo(tipo: TipoUnidad, db: Session = Depends(get_db)) -> dict[str, str]:
    """Para mostrar en el formulario qué código va a recibir la unidad."""
    return {"codigo": siguiente_codigo(db, tipo)}


@router.get(
    "/{unidad_id}",
    response_model=UnidadLeer,
    dependencies=[Depends(requiere_permiso("unidades.ver"))],
)
def obtener(unidad_id: int, db: Session = Depends(get_db)):
    return obtener_o_404(db, unidad_id)


@router.post(
    "",
    response_model=UnidadLeer,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requiere_permiso("unidades.crear"))],
)
def crear(datos: UnidadCrear, db: Session = Depends(get_db)):
    unidad = UnidadProduccion(**datos.model_dump(), codigo=siguiente_codigo(db, datos.tipo))
    db.add(unidad)
    db.commit()
    db.refresh(unidad)
    return unidad


@router.put(
    "/{unidad_id}",
    response_model=UnidadLeer,
    dependencies=[Depends(requiere_permiso("unidades.editar"))],
)
def actualizar(unidad_id: int, datos: UnidadActualizar, db: Session = Depends(get_db)):
    unidad = obtener_o_404(db, unidad_id)
    for campo, valor in datos.model_dump().items():
        setattr(unidad, campo, valor)
    db.commit()
    db.refresh(unidad)
    return unidad


@router.delete(
    "/{unidad_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(requiere_permiso("unidades.eliminar"))],
)
def eliminar(unidad_id: int, db: Session = Depends(get_db)) -> None:
    unidad = obtener_o_404(db, unidad_id)
    db.delete(unidad)
    try:
        db.commit()
    except IntegrityError:
        # Cuando existan lotes o mantenimientos, Postgres impedirá borrar una unidad que los tenga
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "No se puede eliminar: la unidad tiene registros asociados. Márcala como inactiva.",
        )