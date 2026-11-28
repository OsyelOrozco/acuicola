from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db
from app.routers import auth, lotes, unidades

app = FastAPI(title="Acuícola API")

app.include_router(auth.router)
app.include_router(unidades.router)
app.include_router(lotes.router)


@app.get("/health")
def health(db: Session = Depends(get_db)):
    version = db.execute(text("select version()")).scalar_one()
    return {"status": "ok", "database": version}