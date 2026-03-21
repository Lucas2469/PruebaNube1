import uuid

from sqlalchemy import Boolean, Column, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from database import Base


class Grupo(Base):
  __tablename__ = "grupos"

  codigo = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
  grupo = Column(String(100), nullable=False)
  esta_activo = Column(Boolean, default=True, nullable=False)

  personas = relationship("Persona", back_populates="grupo", cascade="all, delete-orphan")


class Persona(Base):
  __tablename__ = "personas"

  codigo = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
  nombres = Column(String(100), nullable=False)
  apellidos = Column(String(100), nullable=False)
  correo = Column(String(150), nullable=True)
  nro_celular = Column(String(20), nullable=True)
  direccion = Column(String(200), nullable=True)
  observaciones = Column(Text, nullable=True)
  fotografia = Column(Text, nullable=True)
  esta_activo = Column(Boolean, default=True, nullable=False)
  grupo_codigo = Column(
    UUID(as_uuid=True),
    ForeignKey("grupos.codigo", ondelete="RESTRICT"),
    nullable=False,
  )

  grupo = relationship("Grupo", back_populates="personas")
