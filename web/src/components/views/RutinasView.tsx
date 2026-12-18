"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock, Dumbbell, Pencil, Plus, RefreshCw, Save, Search, Trash2 } from "lucide-react";
import type { Coach, Miembro, Perfil, Rutina, RutinaEjercicio, ToastMsg } from "@/lib/types";
import { deleteRutina, listCoaches, listMiembros, listRutinas, saveRutina, type RutinaInput } from "@/lib/data";
import { errMsg, fullName } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };

const TIPOS: Rutina["tipo"][] = ["fuerza", "cardio", "flexibilidad", "mixta"];
const DIFICULTADES: Rutina["dificultad"][] = ["principiante", "intermedio", "avanzado"];

function parseEjercicios(text: string): RutinaEjercicio[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [nombre, series, repeticiones, descanso] = line.split("|").map((s) => s.trim());
      const n = Number(series);
      return {
        nombre: nombre || "Ejercicio",
        series: Number.isFinite(n) && n > 0 ? Math.trunc(n) : 3,
        repeticiones: repeticiones || "10",
        descanso: descanso || "60s",
      };
    });
}

function RutinaModal({ rutina, miembros, coaches, onClose, onSaved }: { rutina: Rutina | null; miembros: Miembro[]; coaches: Coach[]; onClose: () => void; onSaved: () => void }) {
  const [nombre, setNombre] = useState(rutina?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(rutina?.descripcion ?? "");
  const [tipo, setTipo] = useState<Rutina["tipo"]>(rutina?.tipo ?? "fuerza");
  const [dificultad, setDificultad] = useState<Rutina["dificultad"]>(rutina?.dificultad ?? "principiante");
  const [duracion, setDuracion] = useState(String(rutina?.duracion_min ?? 45));
  const [asignada, setAsignada] = useState(rutina?.asignada_a ?? "");
  const [coachId, setCoachId] = useState(rutina?.coach_id ?? "");
  const [activo, setActivo] = useState(rutina?.activo ?? true);
  const [ejercicios, setEjercicios] = useState(
    (rutina?.ejercicios ?? []).map((e) => `${e.nombre} | ${e.series} | ${e.repeticiones} | ${e.descanso}`).join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const dur = Number(duracion);
    if (!nombre.trim()) return setError("El nombre es obligatorio.");
    if (!Number.isInteger(dur) || dur <= 0) return setError("La duración debe ser un entero mayor a 0 minutos.");
    const input: RutinaInput = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      tipo,
      dificultad,
      duracion_min: dur,
      ejercicios: parseEjercicios(ejercicios),
      asignada_a: asignada || null,
      coach_id: coachId || null,
      activo,
    };
    setSaving(true);
    try {
      await saveRutina(rutina?.id ?? null, input);
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog title={rutina ? "Editar rutina" : "Nueva rutina"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && <div className="auth-error" role="alert"><AlertTriangle /><span>{error}</span></div>}
          <div className="field"><label htmlFor="rut-nombre">Nombre</label><input id="rut-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required disabled={saving} /></div>
          <div className="field"><label htmlFor="rut-desc">Descripción</label><input id="rut-desc" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} disabled={saving} /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="rut-tipo">Tipo</label><select id="rut-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as Rutina["tipo"])} disabled={saving}>{TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
            <div className="field"><label htmlFor="rut-dif">Dificultad</label><select id="rut-dif" value={dificultad} onChange={(e) => setDificultad(e.target.value as Rutina["dificultad"])} disabled={saving}>{DIFICULTADES.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="rut-dur">Duración (min)</label><input id="rut-dur" type="number" min="1" step="1" value={duracion} onChange={(e) => setDuracion(e.target.value)} disabled={saving} /></div>
            <div className="field"><label htmlFor="rut-asig">Asignada a</label><select id="rut-asig" value={asignada} onChange={(e) => setAsignada(e.target.value)} disabled={saving}><option value="">Sin asignar</option>{miembros.map((m) => <option key={m.id} value={m.id}>{fullName(m.nombre, m.apellido)}</option>)}</select></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="rut-coach">Coach</label><select id="rut-coach" value={coachId} onChange={(e) => setCoachId(e.target.value)} disabled={saving}><option value="">Sin coach</option>{coaches.map((c) => <option key={c.id} value={c.id}>{fullName(c.nombre, c.apellido)}</option>)}</select></div>
            <div className="field"><label htmlFor="rut-activo">Estado</label><select id="rut-activo" value={activo ? "si" : "no"} onChange={(e) => setActivo(e.target.value === "si")} disabled={saving}><option value="si">Activa</option><option value="no">Inactiva</option></select></div>
          </div>
          <div className="field">
            <label htmlFor="rut-ej">Ejercicios (uno por línea: nombre | series | repeticiones | descanso)</label>
            <textarea id="rut-ej" value={ejercicios} onChange={(e) => setEjercicios(e.target.value)} placeholder="Sentadilla | 4 | 10 | 90s" disabled={saving} />
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}><Save /> {saving ? "Guardando..." : "Guardar"}</button>
        </div>
      </form>
    </ModalDialog>
  );
}

export function RutinasView({ perfil, onToast }: Props) {
  const [items, setItems] = useState<Rutina[]>([]);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Rutina | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Rutina | null>(null);
  const [deleting, setDeleting] = useState(false);
  const isAdmin = perfil.rol === "admin";

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [rs, ms, cs] = await Promise.all([listRutinas(), listMiembros(), listCoaches()]);
      setItems(rs);
      setMiembros(ms);
      setCoaches(cs);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) => [r.nombre, r.descripcion, r.tipo, r.dificultad, r.miembro ? fullName(r.miembro.nombre, r.miembro.apellido) : ""].join(" ").toLowerCase().includes(q));
  }, [items, search]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteRutina(deleteTarget.id);
      onToast("Rutina eliminada", "success");
      setDeleteTarget(null);
      await load();
    } catch (e) {
      onToast(errMsg(e), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="view">
      <div className="view-actions">
        <div className="view-actions-group">
          <div className="search-box"><Search aria-hidden /><input className="search-input" aria-label="Buscar rutinas" placeholder="Buscar rutina..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}><RefreshCw /> Actualizar</button>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus /> Nueva rutina</button>
      </div>
      {error && <div className="alert-banner" role="alert"><AlertTriangle /><span>No se pudieron cargar las rutinas: {error}</span></div>}
      {loading ? <div className="card empty">Cargando rutinas...</div> : filtered.length === 0 ? (
        <div className="card empty"><Dumbbell /><p>{items.length === 0 ? "Aún no hay rutinas registradas." : "No hay resultados para la búsqueda."}</p></div>
      ) : (
        <div className="grid-cards">
          {filtered.map((r) => (
            <article key={r.id} className="card" aria-label={`Rutina ${r.nombre}`}>
              <div className="card-head">
                <div>
                  <h2 className="section-title">{r.nombre}</h2>
                  <div className="chip-row">
                    <span className="badge badge-info">{r.tipo}</span>
                    <span className="badge badge-muted">{r.dificultad}</span>
                    <span className={"badge " + (r.activo ? "badge-success" : "badge-muted")}>{r.activo ? "Activa" : "Inactiva"}</span>
                  </div>
                </div>
                <div className="row-actions">
                  <button type="button" className="icon-btn" aria-label={`Editar rutina ${r.nombre}`} onClick={() => { setEditing(r); setModalOpen(true); }}><Pencil /></button>
                  {isAdmin && <button type="button" className="icon-btn" aria-label={`Eliminar rutina ${r.nombre}`} onClick={() => setDeleteTarget(r)}><Trash2 /></button>}
                </div>
              </div>
              {r.descripcion && <p className="auth-sub">{r.descripcion}</p>}
              <div className="plan-meta"><Clock className="inline-icon" /> {r.duracion_min} min · {r.miembro ? `Asignada a ${fullName(r.miembro.nombre, r.miembro.apellido)}` : "Sin asignar"}</div>
              {r.ejercicios.length > 0 && (
                <ul className="feature-list">
                  {r.ejercicios.map((e, i) => <li key={i}><strong>{e.nombre}</strong>: {e.series}×{e.repeticiones} · descanso {e.descanso}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
      {modalOpen && <RutinaModal rutina={editing} miembros={miembros} coaches={coaches} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); onToast(editing ? "Rutina actualizada" : "Rutina creada", "success"); void load(); }} />}
      {deleteTarget && <ConfirmDialog title="Eliminar rutina" message={`¿Eliminar la rutina "${deleteTarget.nombre}"?`} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />}
    </div>
  );
}
