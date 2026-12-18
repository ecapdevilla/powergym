"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Award, Clock, Pencil, Plus, RefreshCw, Trash2, UserCog } from "lucide-react";
import type { Coach, Perfil, ToastMsg } from "@/lib/types";
import { deleteCoach, listCoaches } from "@/lib/data";
import { errMsg, fmtTime, fullName, initials } from "@/lib/utils";
import { CoachModal } from "../modals/CoachModal";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = {
  perfil: Perfil;
  onToast: (msg: string, type?: ToastMsg["type"]) => void;
};

export function CoachesView({ perfil, onToast }: Props) {
  const [items, setItems] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coach | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coach | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listCoaches());
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const isAdmin = perfil.rol === "admin";

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCoach(deleteTarget.id);
      onToast("Coach eliminado", "success");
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
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            <RefreshCw /> Actualizar
          </button>
          <span className="badge badge-info">{items.filter((c) => c.activo).length} activos</span>
        </div>
        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus /> Nuevo coach
          </button>
        )}
      </div>

      {error && (
        <div className="alert-banner" role="alert">
          <AlertTriangle />
          <span>No se pudieron cargar los coaches: {error}</span>
        </div>
      )}

      {loading ? (
        <div className="card empty">Cargando coaches...</div>
      ) : items.length === 0 ? (
        <div className="card empty">
          <UserCog />
          <p>No hay coaches registrados.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {items.map((c) => (
            <article key={c.id} className="card coach-card" aria-label={`Coach ${fullName(c.nombre, c.apellido)}`}>
              <div className="card-head">
                <div className="identity">
                  <div className="avatar lg">{initials(c.nombre, c.apellido)}</div>
                  <div>
                    <h2 className="section-title">{fullName(c.nombre, c.apellido)}</h2>
                    <span className={"badge " + (c.activo ? "badge-success" : "badge-muted")}>{c.activo ? "Activo" : "Inactivo"}</span>
                  </div>
                </div>
                {isAdmin && (
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Editar coach ${fullName(c.nombre, c.apellido)}`}
                      onClick={() => {
                        setEditing(c);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Eliminar coach ${fullName(c.nombre, c.apellido)}`}
                      onClick={() => setDeleteTarget(c)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                )}
              </div>
              <div className="auth-sub">
                {c.especialidad || "Sin especialidad"} · {c.experiencia_anios} año(s) de experiencia
              </div>
              {(c.telefono || c.email) && (
                <div className="cell-sub">
                  {c.telefono || ""} {c.telefono && c.email ? "·" : ""} {c.email || ""}
                </div>
              )}
              {(c.horario_inicio || c.horario_fin) && (
                <div className="plan-meta">
                  <Clock className="inline-icon" /> {fmtTime(c.horario_inicio)} – {fmtTime(c.horario_fin)}
                </div>
              )}
              {c.dias_laborales.length > 0 && (
                <div className="chip-row">
                  {c.dias_laborales.map((d) => (
                    <span key={d} className="badge badge-muted">
                      {d}
                    </span>
                  ))}
                </div>
              )}
              {c.certificaciones.length > 0 && (
                <div>
                  <div className="cell-sub">
                    <Award className="inline-icon" /> Certificaciones
                  </div>
                  <ul className="feature-list">
                    {c.certificaciones.map((cert, i) => (
                      <li key={i}>{cert}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <CoachModal
          coach={editing}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            onToast(editing ? "Coach actualizado" : "Coach creado", "success");
            void load();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Eliminar coach"
          message={`¿Eliminar a ${fullName(deleteTarget.nombre, deleteTarget.apellido)}? Los miembros asignados quedarán sin coach.`}
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </div>
  );
}
