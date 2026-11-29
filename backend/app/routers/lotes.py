import re
import unicodedata
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencias import requiere_permiso
from app.models import EstadoLote, EstadoUnidad, Lote, UnidadProduccion
from app.schemas.lote import LoteActualizar, LoteCrear, LoteLeer, UnidadOpcion

router = APIRouter(prefix="/lotes", tags=["Lotes"])

# Siglas de las especies más comunes (las mismas del sistema original)
SIGLAS_ESPECIE = {
    "tilapia": "TIL",
    "trucha": "TRU",
    "carpa": "CAR",
    "salmon": "SAL",
    "bagre": "BAG",
    "cachama": "CAC",
    "bocachico": "BOC",
    "yamu": "YAM",
}


def _sin_acentos(texto: str) -> str:
    descompuesto = unicodedata.normalize("NFD", texto)
    return "".join(c for c in descompuesto if unicodedata.category(c) != "Mn")


def siglas_especie(especie: str) -> str:
    """'Tilapia nilótica' -> 'TIL'. Si no es conocida, usa iniciales: 'Pez gato azul' -> 'PGA'."""
    texto = _sin_acentos(especie).lower().strip()
    for nombre, siglas in SIGLAS_ESPECIE.items():
        if nombre in texto:
            return siglas
    palabras = re.findall(r"[a-z]+", texto)
    siglas = "".join(p[0] for p in palabras).upper()
    if len(siglas) < 3:
        siglas = "".join(palabras).upper()[:3]
    return siglas[:3] or "LOT"


def generar_codigo(db: Session, especie: str, fecha_inicio: date) -> str:
    """TIL-2026-001, TIL-2026-002... El año es el de la fecha de inicio del lote."""
    prefijo = f"{siglas_especie(especie)}-{fecha_inicio.year}-"
    codigos = db.scalars(select(Lote.codigo).where(Lote.codigo.startswith(prefijo))).all()
    numeros = [int(c[len(prefijo):]) for c in codigos if c[len(prefijo):].isdigit()]
    return f"{prefijo}{max(numeros, default=0) + 1:03d}"


def obtener_o_404(db: Session, lote_id: int) -> Lote:
    lote = db.get(Lote, lote_id)
    if lote is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lote no encontrado")
    return lote


def validar_unidad_activa(db: Session, unidad_id: int | None) -> None:
    if unidad_id is None:
        return
    unidad = db.get(UnidadProduccion, unidad_id)
    if unidad is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "La unidad de producción no existe")
    if unidad.estado != EstadoUnidad.ACTIVO:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            f"La unidad {unidad.codigo} no está activa; no se le pueden asignar lotes",
        )


def validar_unidad_libre(db: Session, unidad_id: int | None, excluir_lote_id: int | None = None) -> None:
    """Regla: una unidad solo puede tener un lote activo a la vez."""
    if unidad_id is None:
        return
    consulta = select(Lote.codigo).where(
        Lote.unidad_produccion_id == unidad_id,
        Lote.estado == EstadoLote.ACTIVO.value,
    )
    if excluir_lote_id is not None:
        consulta = consulta.where(Lote.id != excluir_lote_id)
    ocupante = db.scalar(consulta.limit(1))
    if ocupante:
        unidad = db.get(UnidadProduccion, unidad_id)
        codigo_unidad = unidad.codigo if unidad else str(unidad_id)
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"La unidad {codigo_unidad} ya tiene el lote activo {ocupante}",
        )


def confirmar_cambios(db: Session) -> None:
    """Commit que traduce un choque con las reglas de la base de datos a un mensaje claro."""
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "No se pudo guardar: la unidad ya tiene un lote activo o el código ya existe",
        )


@router.get(
    "",
    response_model=list[LoteLeer],
    dependencies=[Depends(requiere_permiso("lotes.ver"))],
)
def listar(
    buscar: str | None = None,
    estado: EstadoLote | None = None,
    unidad_id: int | None = None,
    db: Session = Depends(get_db),
):
    consulta = (
        select(Lote)
        .options(joinedload(Lote.unidad))
        .order_by(Lote.fecha_inicio.desc(), Lote.id.desc())
    )
    if buscar:
        patron = f"%{buscar.strip()}%"
        consulta = consulta.where(or_(Lote.codigo.ilike(patron), Lote.especie.ilike(patron)))
    if estado:
        consulta = consulta.where(Lote.estado == estado.value)
    if unidad_id:
        consulta = consulta.where(Lote.unidad_produccion_id == unidad_id)
    return db.scalars(consulta).all()


@router.get(
    "/opciones/unidades",
    response_model=list[UnidadOpcion],
    dependencies=[Depends(requiere_permiso("lotes.ver"))],
)
def unidades_disponibles(db: Session = Depends(get_db)):
    """Unidades activas, indicando cuáles ya tienen un lote activo."""
    unidades = db.scalars(
        select(UnidadProduccion)
        .where(UnidadProduccion.estado == EstadoUnidad.ACTIVO.value)
        .order_by(UnidadProduccion.codigo)
    ).all()
    ocupadas = dict(
        db.execute(
            select(Lote.unidad_produccion_id, Lote.codigo).where(
                Lote.estado == EstadoLote.ACTIVO.value,
                Lote.unidad_produccion_id.is_not(None),
            )
        )
        .tuples()
        .all()
    )
    return [
        UnidadOpcion(id=u.id, codigo=u.codigo, nombre=u.nombre, lote_activo=ocupadas.get(u.id))
        for u in unidades
    ]


@router.get(
    "/siguiente-codigo",
    dependencies=[Depends(requiere_permiso("lotes.crear"))],
)
def ver_siguiente_codigo(especie: str, fecha_inicio: date, db: Session = Depends(get_db)) -> dict[str, str]:
    return {"codigo": generar_codigo(db, especie, fecha_inicio)}


@router.get(
    "/{lote_id}",
    response_model=LoteLeer,
    dependencies=[Depends(requiere_permiso("lotes.ver"))],
)
def obtener(lote_id: int, db: Session = Depends(get_db)):
    return obtener_o_404(db, lote_id)


@router.post(
    "",
    response_model=LoteLeer,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requiere_permiso("lotes.crear"))],
)
def crear(datos: LoteCrear, db: Session = Depends(get_db)):
    validar_unidad_activa(db, datos.unidad_produccion_id)
    validar_unidad_libre(db, datos.unidad_produccion_id)

    lote = Lote(
        **datos.model_dump(),
        codigo=generar_codigo(db, datos.especie, datos.fecha_inicio),
        cantidad_actual=datos.cantidad_inicial,
    )
    db.add(lote)
    confirmar_cambios(db)
    db.refresh(lote)
    return lote


@router.put(
    "/{lote_id}",
    response_model=LoteLeer,
    dependencies=[Depends(requiere_permiso("lotes.editar"))],
)
def actualizar(lote_id: int, datos: LoteActualizar, db: Session = Depends(get_db)):
    lote = obtener_o_404(db, lote_id)

    if datos.unidad_produccion_id != lote.unidad_produccion_id:
        validar_unidad_activa(db, datos.unidad_produccion_id)
    if datos.estado == EstadoLote.ACTIVO:
        validar_unidad_libre(db, datos.unidad_produccion_id, excluir_lote_id=lote.id)

    # Si corrigen la cantidad inicial, la actual se mueve por la misma diferencia
    nueva_actual = lote.cantidad_actual + (datos.cantidad_inicial - lote.cantidad_inicial)
    if nueva_actual < 0:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "La cantidad inicial no puede ser menor que los peces que ya salieron del lote",
        )

    for campo, valor in datos.model_dump().items():
        setattr(lote, campo, valor)
    lote.cantidad_actual = nueva_actual

    confirmar_cambios(db)
    db.refresh(lote)
    return lote


@router.delete(
    "/{lote_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(requiere_permiso("lotes.eliminar"))],
)
def eliminar(lote_id: int, db: Session = Depends(get_db)) -> None:
    lote = obtener_o_404(db, lote_id)
    db.delete(lote)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "No se puede eliminar: el lote tiene registros asociados. Márcalo como inactivo.",
        )