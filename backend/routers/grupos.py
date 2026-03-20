import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Grupo
from schemas import GrupoCreate, GrupoRead, GrupoUpdate


router = APIRouter(prefix="/grupos", tags=["grupos"])


def get_db():
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()


@router.get("/", response_model=list[GrupoRead])
def listar_grupos(db: Session = Depends(get_db)):
  return db.query(Grupo).order_by(Grupo.grupo).all()


@router.get("/{codigo}", response_model=GrupoRead)
def obtener_grupo(codigo: uuid.UUID, db: Session = Depends(get_db)):
  grupo = db.query(Grupo).filter(Grupo.codigo == codigo).first()
  if not grupo:
    raise HTTPException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Grupo no encontrado",
    )
  return grupo


@router.post("/", response_model=GrupoRead, status_code=status.HTTP_201_CREATED)
def crear_grupo(payload: GrupoCreate, db: Session = Depends(get_db)):
  data = payload.model_dump()
  grupo = Grupo(**data)
  db.add(grupo)
  db.commit()
  db.refresh(grupo)
  return grupo


@router.put("/{codigo}", response_model=GrupoRead)
def actualizar_grupo(
  codigo: uuid.UUID,
  payload: GrupoUpdate,
  db: Session = Depends(get_db),
):
  grupo = db.query(Grupo).filter(Grupo.codigo == codigo).first()
  if not grupo:
    raise HTTPException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Grupo no encontrado",
    )

  update_data = payload.model_dump(exclude_unset=True)
  for field, value in update_data.items():
    setattr(grupo, field, value)

  db.commit()
  db.refresh(grupo)
  return grupo

