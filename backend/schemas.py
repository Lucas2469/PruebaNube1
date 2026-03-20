import uuid
from typing import Optional

from pydantic import BaseModel, EmailStr


class GrupoBase(BaseModel):
  grupo: str
  esta_activo: bool = True


class GrupoCreate(GrupoBase):
  pass


class GrupoUpdate(BaseModel):
  grupo: Optional[str] = None
  esta_activo: Optional[bool] = None


class GrupoRead(GrupoBase):
  codigo: uuid.UUID

  class Config:
    from_attributes = True


class PersonaBase(BaseModel):
  nombres: str
  apellidos: str
  correo: Optional[EmailStr] = None
  nro_celular: Optional[str] = None
  direccion: Optional[str] = None
  observaciones: Optional[str] = None
  fotografia: Optional[str] = None
  esta_activo: bool = True
  grupo_codigo: uuid.UUID


class PersonaCreate(PersonaBase):
  pass


class PersonaUpdate(BaseModel):
  nombres: Optional[str] = None
  apellidos: Optional[str] = None
  correo: Optional[EmailStr] = None
  nro_celular: Optional[str] = None
  direccion: Optional[str] = None
  observaciones: Optional[str] = None
  fotografia: Optional[str] = None
  esta_activo: Optional[bool] = None
  grupo_codigo: Optional[uuid.UUID] = None


class PersonaRead(BaseModel):
  codigo: uuid.UUID
  nombres: str
  apellidos: str
  correo: Optional[EmailStr] = None
  nro_celular: Optional[str] = None
  direccion: Optional[str] = None
  observaciones: Optional[str] = None
  fotografia: Optional[str] = None
  esta_activo: bool
  grupo_codigo: uuid.UUID

  class Config:
    from_attributes = True

