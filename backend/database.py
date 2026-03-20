import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


load_dotenv()


_raw = os.getenv(
  "DATABASE_URL",
  "postgresql+psycopg2://contactos_user:TU_PASSWORD@localhost:5432/contactos_db",
)
# Render y otros proveedores usan postgres://; SQLAlchemy requiere postgresql://
if _raw.startswith("postgres://"):
  _raw = "postgresql+psycopg2://" + _raw[len("postgres://") :]
elif _raw.startswith("postgresql://") and "+psycopg2" not in _raw:
  _raw = _raw.replace("postgresql://", "postgresql+psycopg2://", 1)
DATABASE_URL = _raw


class Base(DeclarativeBase):
  pass


engine = create_engine(DATABASE_URL, future=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
