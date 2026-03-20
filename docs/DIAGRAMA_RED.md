# Diagrama de red - Gestor de Contactos (despliegue en la nube)

## Arquitectura de despliegue

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              INTERNET (usuarios)                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┴─────────────────┐
                    │                                   │
                    ▼                                   ▼
┌───────────────────────────────┐       ┌───────────────────────────────┐
│         VERCEL (CDN)           │       │         RENDER                │
│  Frontend (React + Vite)       │       │  Backend (FastAPI)            │
│                                │       │                                │
│  Dominio:                      │       │  Dominio:                      │
│  https://gestor-contactos-     │ ─────►│  https://contactos-api-       │
│  xxxx.vercel.app               │  API  │  xxxx.onrender.com            │
│                                │       │                                │
│  IP: CDN global (multi-IP)     │       │  IP: asignada por Render       │
└───────────────────────────────┘       └────────────────┬──────────────┘
                                                          │
                                                          │ Conexión interna
                                                          │ (misma red Render)
                                                          ▼
                                               ┌───────────────────────────────┐
                                               │  RENDER - PostgreSQL          │
                                               │  Base de datos                │
                                               │                                │
                                               │  Host interno:                 │
                                               │  dpg-xxxxx-a.oregon-          │
                                               │  postgres.render.com:5432      │
                                               │                                │
                                               │  BD: contactos_db              │
                                               │  Usuario: (generado por        │
                                               │           Render)              │
                                               └───────────────────────────────┘
```

---

## Flujo de datos

| Origen          | Destino        | Protocolo | Puerto | Descripción                                      |
|-----------------|----------------|-----------|--------|--------------------------------------------------|
| Usuario         | Vercel         | HTTPS     | 443    | Carga la app React (HTML, JS, CSS)               |
| Navegador       | Render (API)   | HTTPS     | 443    | Peticiones REST (GET/POST/PUT grupos, personas)  |
| Render (API)    | PostgreSQL     | TCP       | 5432   | Consultas SQL (lectura/escritura)                |
| Render (API)    | /media/*       | -         | -      | Servir archivos estáticos (fotos subidas)        |

---

## Dominios y URLs típicas

| Componente   | URL de ejemplo                                   | Descripción              |
|--------------|---------------------------------------------------|--------------------------|
| Frontend     | `https://gestor-contactos-abc123.vercel.app`       | App React en Vercel      |
| Backend API  | `https://contactos-api-xyz onrender.com`          | API FastAPI en Render    |
| Docs API     | `https://contactos-api-xyz.onrender.com/docs`     | Swagger UI               |
| Media (fotos)| `https://contactos-api-xyz.onrender.com/media/…`  | Imágenes de personas     |
| PostgreSQL   | (interno Render, no accesible desde internet)     | Base de datos            |

---

## Diagrama Mermaid (para visualizar en GitHub/GitLab)

```mermaid
flowchart TB
    subgraph Internet["🌐 Internet"]
        User[Usuario / Navegador]
    end

    subgraph Vercel["Vercel - Frontend"]
        FE[React App<br/>gestor-contactos.vercel.app]
    end

    subgraph Render["Render - Backend"]
        API[FastAPI<br/>contactos-api.onrender.com]
        Media[/media - Fotos]
    end

    subgraph RenderDB["Render - PostgreSQL"]
        PG[(contactos_db)]
    end

    User -->|HTTPS :443| FE
    User -->|fetch API| API
    FE -->|REST JSON| API
    API -->|SQL 5432| PG
    API --> Media
```

---

## Nota sobre IPs

En servicios gestionados como Vercel y Render:

- **Vercel**: usa una red CDN global; las IPs cambian y no suelen publicarse. El acceso es por dominio.
- **Render**: asigna IPs a los servicios, pero el acceso recomendado es siempre por el dominio HTTPS proporcionado (ej. `contactos-api-xxxx.onrender.com`).

Para ver la IP actual de un servicio en Render, puedes usar `nslookup contactos-api-xxxx.onrender.com` en la terminal.
