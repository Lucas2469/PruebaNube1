import { useEffect, useMemo, useState } from "react";
import "./style.css";

type UUID = string;

type Grupo = {
  codigo: UUID;
  grupo: string;
  esta_activo: boolean;
};

type Persona = {
  codigo: UUID;
  nombres: string;
  apellidos: string;
  correo?: string;
  nro_celular?: string;
  direccion?: string;
  observaciones?: string;
  fotografia?: string;
  esta_activo: boolean;
  grupo_codigo: UUID;
};

type PersonaFormState = Omit<Persona, "codigo">;
type GrupoFormState = Omit<Grupo, "codigo">;

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type TabKey = "personas" | "grupos";

export function App() {
  const [tab, setTab] = useState<TabKey>("personas");
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedGrupo, setSelectedGrupo] = useState<Grupo | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);

  const [grupoForm, setGrupoForm] = useState<GrupoFormState>({
    grupo: "",
    esta_activo: true,
  });

  const [personaForm, setPersonaForm] = useState<PersonaFormState>({
    nombres: "",
    apellidos: "",
    correo: "",
    nro_celular: "",
    direccion: "",
    observaciones: "",
    fotografia: "",
    esta_activo: true,
    grupo_codigo: "" as UUID,
  });
  const [fotoArchivo, setFotoArchivo] = useState<File | null>(null);
  const [personaErrors, setPersonaErrors] = useState<Record<string, string>>({});
  const [grupoErrors, setGrupoErrors] = useState<Record<string, string>>({});

  const tituloFormularioPersona = selectedPersona ? "Editar persona" : "Nueva persona";
  const tituloFormularioGrupo = selectedGrupo ? "Editar grupo" : "Nuevo grupo";

  const personaOrdenadas = useMemo(
    () =>
      [...personas].sort((a, b) => {
        const ap = a.apellidos.localeCompare(b.apellidos);
        if (ap !== 0) return ap;
        return a.nombres.localeCompare(b.nombres);
      }),
    [personas],
  );

  async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
        },
        ...init,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error HTTP ${res.status}`);
      }
      return (await res.json()) as T;
    } catch (e) {
      if (e instanceof Error && e.message.includes("Failed to fetch")) {
        setError("No se pudo conectar con el servidor");
      } else {
        setError(e instanceof Error ? e.message : "Error de red");
      }
      throw e;
    } finally {
      setLoading(false);
    }
  }

  async function cargarGrupos() {
    const data = await fetchJSON<Grupo[]>(`${API_BASE_URL}/grupos/`);
    setGrupos(data);
  }

  async function cargarPersonas() {
    const data = await fetchJSON<Persona[]>(`${API_BASE_URL}/personas/`);
    setPersonas(data);
  }

  useEffect(() => {
    cargarGrupos().catch(() => undefined);
    cargarPersonas().catch(() => undefined);
  }, []);

  function resetPersonaForm() {
    setSelectedPersona(null);
    setPersonaForm({
      nombres: "",
      apellidos: "",
      correo: "",
      nro_celular: "",
      direccion: "",
      observaciones: "",
      fotografia: "",
      esta_activo: true,
      grupo_codigo: "" as UUID,
    });
    setFotoArchivo(null);
    setPersonaErrors({});
  }

  function resetGrupoForm() {
    setSelectedGrupo(null);
    setGrupoForm({
      grupo: "",
      esta_activo: true,
    });
    setGrupoErrors({});
  }

  async function handleSubmitGrupo(e: React.FormEvent) {
    e.preventDefault();
    const nombre = grupoForm.grupo.trim();
    const nuevoErrors: Record<string, string> = {};
    if (!nombre) {
      nuevoErrors.grupo = "El nombre del grupo es obligatorio";
    } else if (nombre.length < 3) {
      nuevoErrors.grupo = "El grupo debe tener al menos 3 caracteres";
    }
    setGrupoErrors(nuevoErrors);
    if (Object.keys(nuevoErrors).length > 0) return;

    const payload = {
      grupo: nombre,
      esta_activo: grupoForm.esta_activo,
    };

    if (selectedGrupo) {
      await fetchJSON<Grupo>(`${API_BASE_URL}/grupos/${selectedGrupo.codigo}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      await fetchJSON<Grupo>(`${API_BASE_URL}/grupos/`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    await cargarGrupos();
    resetGrupoForm();
  }

  async function handleSubmitPersona(e: React.FormEvent) {
    e.preventDefault();

    const nombres = personaForm.nombres.trim();
    const apellidos = personaForm.apellidos.trim();
    const grupoCodigo = personaForm.grupo_codigo;
    const nuevoErrors: Record<string, string> = {};

    if (!nombres) {
      nuevoErrors.nombres = "Los nombres son obligatorios";
    } else if (nombres.length < 2) {
      nuevoErrors.nombres = "Debe tener al menos 2 caracteres";
    }

    if (!apellidos) {
      nuevoErrors.apellidos = "Los apellidos son obligatorios";
    } else if (apellidos.length < 2) {
      nuevoErrors.apellidos = "Debe tener al menos 2 caracteres";
    }

    if (personaForm.correo) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(personaForm.correo)) {
        nuevoErrors.correo = "Correo no es válido";
      }
    }

    if (personaForm.nro_celular) {
      const phoneRegex = /^[0-9+\-\s]{7,20}$/;
      if (!phoneRegex.test(personaForm.nro_celular)) {
        nuevoErrors.nro_celular = "Celular debe tener solo números y al menos 7 dígitos";
      }
    }

    if (!grupoCodigo) {
      nuevoErrors.grupo_codigo = "Debes seleccionar un grupo";
    }

    setPersonaErrors(nuevoErrors);
    if (Object.keys(nuevoErrors).length > 0) return;

    const formData = new FormData();
    formData.append("nombres", nombres);
    formData.append("apellidos", apellidos);
    if (personaForm.correo) formData.append("correo", personaForm.correo);
    if (personaForm.nro_celular) formData.append("nro_celular", personaForm.nro_celular);
    if (personaForm.direccion) formData.append("direccion", personaForm.direccion);
    if (personaForm.observaciones) formData.append("observaciones", personaForm.observaciones);
    formData.append("esta_activo", String(personaForm.esta_activo));
    formData.append("grupo_codigo", grupoCodigo);

    if (fotoArchivo) {
      formData.append("fotografia", fotoArchivo);
    }

    const url = selectedPersona
      ? `${API_BASE_URL}/personas/${selectedPersona.codigo}`
      : `${API_BASE_URL}/personas/`;
    const method = selectedPersona ? "PUT" : "POST";

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(url, {
        method,
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error HTTP ${res.status}`);
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("Failed to fetch")) {
        setError("No se pudo conectar con el servidor");
      } else {
        setError(e instanceof Error ? e.message : "Error de red");
      }
      return;
    } finally {
      setLoading(false);
    }

    await cargarPersonas();
    resetPersonaForm();
  }

  function handleEditarGrupo(grupo: Grupo) {
    setSelectedGrupo(grupo);
    setGrupoForm({
      grupo: grupo.grupo,
      esta_activo: grupo.esta_activo,
    });
  }

  function handleEditarPersona(persona: Persona) {
    setSelectedPersona(persona);
    setPersonaForm({
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      correo: persona.correo ?? "",
      nro_celular: persona.nro_celular ?? "",
      direccion: persona.direccion ?? "",
      observaciones: persona.observaciones ?? "",
      fotografia: persona.fotografia ?? "",
      esta_activo: persona.esta_activo,
      grupo_codigo: persona.grupo_codigo,
    });
    setFotoArchivo(null);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__title">
          <span className="app-logo">📇</span>
          <div>
            <h1>Gestor de Contactos</h1>
            <p>Panel para administrar personas y grupos</p>
          </div>
        </div>
        <nav className="app-nav">
          <button
            type="button"
            className={`nav-button ${tab === "personas" ? "nav-button--primary" : ""}`}
            onClick={() => setTab("personas")}
          >
            Personas
          </button>
          <button
            type="button"
            className={`nav-button ${tab === "grupos" ? "nav-button--primary" : ""}`}
            onClick={() => setTab("grupos")}
          >
            Grupos
          </button>
        </nav>
      </header>

      <main className="app-main">
        {error && (
          <section className="card card--error">
            <p>{error}</p>
          </section>
        )}

        {tab === "personas" ? (
          <>
            <section className="card card--highlight">
              <h2>{tituloFormularioPersona}</h2>
              <form className="form-grid" onSubmit={handleSubmitPersona}>
                <div className="form-row">
                  <label>
                    Nombres
                    <input
                      type="text"
                      value={personaForm.nombres}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({ ...prev, nombres: e.target.value }))
                      }
                      required
                    />
                    {personaErrors.nombres && (
                      <span className="field-error">{personaErrors.nombres}</span>
                    )}
                  </label>
                  <label>
                    Apellidos
                    <input
                      type="text"
                      value={personaForm.apellidos}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({ ...prev, apellidos: e.target.value }))
                      }
                      required
                    />
                    {personaErrors.apellidos && (
                      <span className="field-error">{personaErrors.apellidos}</span>
                    )}
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Correo
                    <input
                      type="email"
                      value={personaForm.correo ?? ""}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({ ...prev, correo: e.target.value }))
                      }
                    />
                    {personaErrors.correo && (
                      <span className="field-error">{personaErrors.correo}</span>
                    )}
                  </label>
                  <label>
                    Celular
                    <input
                      type="tel"
                      value={personaForm.nro_celular ?? ""}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({ ...prev, nro_celular: e.target.value }))
                      }
                    />
                    {personaErrors.nro_celular && (
                      <span className="field-error">{personaErrors.nro_celular}</span>
                    )}
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Dirección
                    <input
                      type="text"
                      value={personaForm.direccion ?? ""}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({ ...prev, direccion: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Grupo
                    <select
                      value={personaForm.grupo_codigo ?? ""}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({
                          ...prev,
                          grupo_codigo: e.target.value as UUID,
                        }))
                      }
                      required
                    >
                      <option value="">Selecciona un grupo</option>
                      {grupos.map((g) => (
                        <option key={g.codigo} value={g.codigo}>
                          {g.grupo}
                        </option>
                      ))}
                    </select>
                    {personaErrors.grupo_codigo && (
                      <span className="field-error">{personaErrors.grupo_codigo}</span>
                    )}
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Observaciones
                    <textarea
                      rows={3}
                      value={personaForm.observaciones ?? ""}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({ ...prev, observaciones: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Fotografía (solo imágenes)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setFotoArchivo(file);
                      }}
                    />
                  </label>
                </div>

                <div className="form-row form-row--end">
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={personaForm.esta_activo}
                      onChange={(e) =>
                        setPersonaForm((prev) => ({
                          ...prev,
                          esta_activo: e.target.checked,
                        }))
                      }
                    />
                    Activo
                  </label>

                  <div className="form-actions">
                    {selectedPersona && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={resetPersonaForm}
                      >
                        Cancelar edición
                      </button>
                    )}
                    <button type="submit" className="primary-button" disabled={loading}>
                      {loading ? "Guardando..." : "Guardar persona"}
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <section className="card">
              <h3>Lista de personas</h3>
              {personaOrdenadas.length === 0 ? (
                <p>No hay personas registradas todavía.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Foto</th>
                        <th>Nombre completo</th>
                        <th>Correo</th>
                        <th>Celular</th>
                        <th>Grupo</th>
                        <th>Estado</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {personaOrdenadas.map((p) => {
                        const grupo = grupos.find((g) => g.codigo === p.grupo_codigo);
                        const nombreCompleto = `${p.nombres} ${p.apellidos}`;
                        const fotoSrc =
                          p.fotografia && !p.fotografia.startsWith("http")
                            ? `${API_BASE_URL}${p.fotografia}`
                            : p.fotografia;
                        return (
                          <tr key={p.codigo}>
                            <td>
                              {fotoSrc ? (
                                <img
                                  src={fotoSrc}
                                  alt={nombreCompleto}
                                  className="avatar"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="avatar avatar--placeholder">
                                  {p.nombres.charAt(0)}
                                  {p.apellidos.charAt(0)}
                                </div>
                              )}
                            </td>
                            <td>{nombreCompleto}</td>
                            <td>{p.correo || "—"}</td>
                            <td>{p.nro_celular || "—"}</td>
                            <td>{grupo ? grupo.grupo : "Sin grupo"}</td>
                            <td>
                              <span
                                className={
                                  p.esta_activo ? "pill pill--success" : "pill pill--muted"
                                }
                              >
                                {p.esta_activo ? "Activo" : "Inactivo"}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="link-button"
                                onClick={() => handleEditarPersona(p)}
                              >
                                Editar
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : (
          <>
            <section className="card card--highlight">
              <h2>{tituloFormularioGrupo}</h2>
              <form className="form-grid" onSubmit={handleSubmitGrupo}>
                <div className="form-row">
                  <label>
                    Nombre del grupo
                    <input
                      type="text"
                      value={grupoForm.grupo}
                      onChange={(e) =>
                        setGrupoForm((prev) => ({ ...prev, grupo: e.target.value }))
                      }
                      required
                    />
                    {grupoErrors.grupo && (
                      <span className="field-error">{grupoErrors.grupo}</span>
                    )}
                  </label>
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={grupoForm.esta_activo}
                      onChange={(e) =>
                        setGrupoForm((prev) => ({
                          ...prev,
                          esta_activo: e.target.checked,
                        }))
                      }
                    />
                    Activo
                  </label>
                </div>

                <div className="form-row form-row--end">
                  <div className="form-actions">
                    {selectedGrupo && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={resetGrupoForm}
                      >
                        Cancelar edición
                      </button>
                    )}
                    <button type="submit" className="primary-button" disabled={loading}>
                      {loading ? "Guardando..." : "Guardar grupo"}
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <section className="card">
              <h3>Lista de grupos</h3>
              {grupos.length === 0 ? (
                <p>No hay grupos registrados todavía.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Estado</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {grupos.map((g) => (
                        <tr key={g.codigo}>
                          <td>{g.grupo}</td>
                          <td>
                            <span
                              className={
                                g.esta_activo ? "pill pill--success" : "pill pill--muted"
                              }
                            >
                              {g.esta_activo ? "Activo" : "Inactivo"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="link-button"
                              onClick={() => handleEditarGrupo(g)}
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

