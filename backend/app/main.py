from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db

app = FastAPI(title="Acuícola API")


@app.get("/health")
def health(db: Session = Depends(get_db)):
    version = db.execute(text("select version()")).scalar_one()
    return {"status": "ok", "database": version}