import uuid
from typing import Optional

from sqlalchemy import Boolean, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Grupo(Base):
  __tablename__ = "grupos"

  codigo: Mapped[uuid.UUID] = mapped_column(
    "codigo",
    UUID(as_uuid=True),
    primary_key=True,
    default=uuid.uuid4,
  )
  grupo: Mapped[str] = mapped_column(String(100), nullable=False)
  esta_activo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

  personas: Mapped[list["Persona"]] = relationship(
    back_populates="grupo", cascade="all, delete-orphan"
  )


class Persona(Base):
  __tablename__ = "personas"

  codigo: Mapped[uuid.UUID] = mapped_column(
    "codigo",
    UUID(as_uuid=True),
    primary_key=True,
    default=uuid.uuid4,
  )
  nombres: Mapped[str] = mapped_column(String(100), nullable=False)
  apellidos: Mapped[str] = mapped_column(String(100), nullable=False)
  correo: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
  nro_celular: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
  direccion: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
  observaciones: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
  fotografia: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
  esta_activo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

  grupo_codigo: Mapped[uuid.UUID] = mapped_column(
    UUID(as_uuid=True),
    ForeignKey("grupos.codigo", ondelete="RESTRICT"),
    nullable=False,
  )

  grupo: Mapped[Grupo] = relationship(back_populates="personas")
