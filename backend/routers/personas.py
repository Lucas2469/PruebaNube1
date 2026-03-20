import os
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session, joinedload

from database import SessionLocal
from models import Grupo, Persona
from schemas import PersonaRead


router = APIRouter(prefix="/personas", tags=["personas"])

MEDIA_DIR = Path("media")


def get_db():
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()


def guardar_fotografia(fotografia: UploadFile | None) -> str | None:
  if fotografia is None or fotografia.filename == "":
    return None

  if not fotografia.content_type or not fotografia.content_type.startswith("image/"):
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail="Solo se permiten archivos de imagen",
    )

  extension = os.path.splitext(fotografia.filename)[1] or ".jpg"
  filename = f"{uuid.uuid4()}{extension}"
  destino = MEDIA_DIR / filename
  destino.parent.mkdir(parents=True, exist_ok=True)

  with destino.open("wb") as buffer:
    shutil.copyfileobj(fotografia.file, buffer)

  # Ruta relativa que luego el frontend podrá prefijar con la URL del backend
  return f"/media/{filename}"


@router.get("/", response_model=list[PersonaRead])
def listar_personas(db: Session = Depends(get_db)):
  return (
    db.query(Persona)
    .options(joinedload(Persona.grupo))
    .order_by(Persona.apellidos, Persona.nombres)
    .all()
  )


@router.get("/{codigo}", response_model=PersonaRead)
def obtener_persona(codigo: uuid.UUID, db: Session = Depends(get_db)):
  persona = (
    db.query(Persona)
    .options(joinedload(Persona.grupo))
    .filter(Persona.codigo == codigo)
    .first()
  )
  if not persona:
    raise HTTPException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Persona no encontrada",
    )
  return persona


@router.post("/", response_model=PersonaRead, status_code=status.HTTP_201_CREATED)
def crear_persona(
  nombres: str = Form(...),
  apellidos: str = Form(...),
  correo: str | None = Form(None),
  nro_celular: str | None = Form(None),
  direccion: str | None = Form(None),
  observaciones: str | None = Form(None),
  esta_activo: bool = Form(True),
  grupo_codigo: uuid.UUID = Form(...),
  fotografia: UploadFile | None = File(None),
  db: Session = Depends(get_db),
):
  grupo = db.query(Grupo).filter(Grupo.codigo == grupo_codigo).first()
  if not grupo:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail="El grupo indicado no existe",
    )

  ruta_foto = guardar_fotografia(fotografia)

  persona = Persona(
    nombres=nombres,
    apellidos=apellidos,
    correo=correo,
    nro_celular=nro_celular,
    direccion=direccion,
    observaciones=observaciones,
    fotografia=ruta_foto,
    esta_activo=esta_activo,
    grupo_codigo=grupo_codigo,
  )
  db.add(persona)
  db.commit()
  db.refresh(persona)
  return persona


@router.put("/{codigo}", response_model=PersonaRead)
def actualizar_persona(
  codigo: uuid.UUID,
  nombres: str | None = Form(None),
  apellidos: str | None = Form(None),
  correo: str | None = Form(None),
  nro_celular: str | None = Form(None),
  direccion: str | None = Form(None),
  observaciones: str | None = Form(None),
  esta_activo: bool | None = Form(None),
  grupo_codigo: uuid.UUID | None = Form(None),
  fotografia: UploadFile | None = File(None),
  db: Session = Depends(get_db),
):
  persona = db.query(Persona).filter(Persona.codigo == codigo).first()
  if not persona:
    raise HTTPException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Persona no encontrada",
    )

  if grupo_codigo is not None:
    nuevo_grupo = db.query(Grupo).filter(Grupo.codigo == grupo_codigo).first()
    if not nuevo_grupo:
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="El nuevo grupo indicado no existe",
      )
    persona.grupo_codigo = grupo_codigo

  if nombres is not None:
    persona.nombres = nombres
  if apellidos is not None:
    persona.apellidos = apellidos
  if correo is not None:
    persona.correo = correo
  if nro_celular is not None:
    persona.nro_celular = nro_celular
  if direccion is not None:
    persona.direccion = direccion
  if observaciones is not None:
    persona.observaciones = observaciones
  if esta_activo is not None:
    persona.esta_activo = esta_activo

  if fotografia is not None:
    ruta_foto = guardar_fotografia(fotografia)
    if ruta_foto is not None:
      persona.fotografia = ruta_foto

  db.commit()
  db.refresh(persona)
  return persona

