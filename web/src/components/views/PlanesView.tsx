"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Clock, CreditCard, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import type { Perfil, Plan, ToastMsg } from "@/lib/types";
import { deletePlan, listPlanes } from "@/lib/data";
import { errMsg, fmtMoney } from "@/lib/utils";
import { PlanModal } from "../modals/PlanModal";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = {
  perfil: Perfil;
  onToast: (msg: string, type?: ToastMsg["type"]) => void;
};

export function PlanesView({ perfil, onToast }: Props) {
  const [items, setItems] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listPlanes());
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
      await deletePlan(deleteTarget.id);
      onToast("Plan eliminado", "success");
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
          <span className="badge badge-info">{items.filter((p) => p.activo).length} activos</span>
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
            <Plus /> Nuevo plan
          </button>
        )}
      </div>

      {error && (
        <div className="alert-banner" role="alert">
          <AlertTriangle />
          <span>No se pudieron cargar los planes: {error}</span>
        </div>
      )}

      {loading ? (
        <div className="card empty">Cargando planes...</div>
      ) : items.length === 0 ? (
        <div className="card empty">
          <CreditCard />
          <p>No hay planes registrados.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {items.map((p) => (
            <article key={p.id} className="card plan-card" aria-label={`Plan ${p.nombre}`}>
              <div className="card-head">
                <div>
                  <h2 className="section-title">{p.nombre}</h2>
                  <span className={"badge " + (p.activo ? "badge-success" : "badge-muted")}>{p.activo ? "Activo" : "Inactivo"}</span>
                </div>
                {isAdmin && (
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Editar plan ${p.nombre}`}
                      onClick={() => {
                        setEditing(p);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Eliminar plan ${p.nombre}`}
                      onClick={() => setDeleteTarget(p)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                )}
              </div>
              <div>
                <div className="plan-price">{fmtMoney(p.precio)}</div>
                <div className="plan-meta">
                  <Clock className="inline-icon" /> {p.duracion_dias} día(s)
                </div>
              </div>
              {p.descripcion && <p className="auth-sub">{p.descripcion}</p>}
              {p.caracteristicas.length > 0 && (
                <ul className="feature-list">
                  {p.caracteristicas.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <PlanModal
          plan={editing}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            onToast(editing ? "Plan actualizado" : "Plan creado", "success");
            void load();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Eliminar plan"
          message={`¿Eliminar el plan "${deleteTarget.nombre}"? Los miembros asignados quedarán sin plan.`}
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </div>
  );
}
