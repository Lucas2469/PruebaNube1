# Guía de despliegue en la nube - Gestor de Contactos

Esta guía te lleva paso a paso para desplegar la aplicación en **Render** (backend + PostgreSQL) y **Vercel** (frontend).

---

## Requisitos previos

- Cuenta en [Render](https://render.com) (gratis)
- Cuenta en [Vercel](https://vercel.com) (gratis)
- Repositorio en **GitHub** con el código del proyecto subido

---

## Paso 1: Subir el código a GitHub

1. Crea un repositorio nuevo en GitHub (por ejemplo `gestor-contactos`).
2. En la carpeta del proyecto (`SD1N`), ejecuta:

```powershell
cd C:\Users\LUCAS\Desktop\SD1N
git init
git add .
git commit -m "Proyecto inicial - Gestor de Contactos"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/gestor-contactos.git
git push -u origin main
```

---

## Paso 2: Desplegar PostgreSQL y Backend en Render

### 2.1 Crear base de datos PostgreSQL

1. Entra a [dashboard.render.com](https://dashboard.render.com).
2. **New** → **PostgreSQL**.
3. Configura:
   - **Name**: `contactos-db`
   - **Region**: la más cercana a ti (por ejemplo `Oregon (US West)`).
   - **Plan**: Free.
4. **Create Database**.
5. Cuando termine, copia la **Internal Database URL** (la usarás en el backend).

### 2.2 Crear servicio Web (Backend)

1. **New** → **Web Service**.
2. Conecta tu repositorio de GitHub y selecciona el proyecto `gestor-contactos`.
3. Configura:
   - **Name**: `contactos-api`
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. En **Environment**:
   - **Key**: `DATABASE_URL`  
     **Value**: pega la Internal Database URL de la base que creaste.
   - **Key**: `CORS_ORIGINS`  
     **Value**: `https://tu-app.vercel.app` (lo actualizarás cuando tengas la URL de Vercel; por ahora puedes poner `*` para pruebas).
5. **Create Web Service**.
6. Espera a que termine el despliegue. La URL de tu API será algo como:  
   `https://contactos-api-xxxx.onrender.com`

### 2.3 Crear tablas en PostgreSQL (Render)

Render crea una base vacía. Las tablas se crean automáticamente al arrancar el backend (`Base.metadata.create_all`).  
**Importante**: En Render, el usuario por defecto no tiene permisos para crear extensiones. Si falla el UUID, usa la **Web Shell** del servicio para conectarte y ejecutar:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

O bien conecta con un cliente (DBeaver, pgAdmin) usando la **External Database URL** y crea manualmente las tablas `grupos` y `personas` tal como se indicó al inicio del proyecto.

---

## Paso 3: Desplegar Frontend en Vercel

1. Entra a [vercel.com](https://vercel.com) y conecta tu cuenta de GitHub.
2. **Add New** → **Project**.
3. Importa el repositorio `gestor-contactos`.
4. Configura:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: (dejar por defecto, Vercel lo detecta)
   - **Output Directory**: `dist`
5. En **Environment Variables**:
   - **Key**: `VITE_API_URL`  
     **Value**: `https://contactos-api-xxxx.onrender.com` (la URL de tu backend en Render, **sin** barra final).
6. **Deploy**.
7. Cuando termine, tendrás una URL como:  
   `https://gestor-contactos-xxxx.vercel.app`

---

## Paso 4: Conectar Frontend y Backend (CORS)

1. Vuelve a **Render** → tu servicio `contactos-api` → **Environment**.
2. Edita `CORS_ORIGINS` y pon la URL exacta de tu frontend en Vercel, por ejemplo:  
   `https://gestor-contactos-xxxx.vercel.app`
3. **Save Changes** (Render redeployará automáticamente).

---

## Paso 5: Probar la aplicación

1. Abre la URL de Vercel en el navegador.
2. Crea un grupo, luego una persona con foto.
3. Verifica que todo funcione correctamente.

---

## Notas

- **Plan Free de Render**: el backend puede “dormir” tras unos minutos de inactividad. La primera petición tras dormir puede tardar ~30 segundos.
- **Fotos**: en el plan Free, los archivos subidos se guardan en disco local del backend. Si el servicio se reinicia o redeploya, las fotos se pierden. Para producción real se usaría almacenamiento externo (S3, Cloudinary, etc.).
- **PostgreSQL en Render**: el plan Free tiene límites de almacenamiento y conexiones. Para más tráfico, considera planes de pago.

---

## Diagrama de red

Ver el archivo `docs/DIAGRAMA_RED.md` con la arquitectura de servidores e IPs/dominios.
