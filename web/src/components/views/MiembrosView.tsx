"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Pencil, Plus, RefreshCw, Search, Trash2, Users } from "lucide-react";
import type { Coach, Miembro, Perfil, Plan, ToastMsg } from "@/lib/types";
import { deleteMiembro, listCoaches, listMiembros, listPlanes } from "@/lib/data";
import { errMsg, fmtDate, fullName, initials } from "@/lib/utils";
import { MiembroModal } from "../modals/MiembroModal";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = {
  perfil: Perfil;
  onToast: (msg: string, type?: ToastMsg["type"]) => void;
};

function estadoBadge(estado: Miembro["estado"]): string {
  if (estado === "activo") return "badge badge-success";
  if (estado === "suspendido") return "badge badge-warning";
  return "badge badge-muted";
}

export function MiembrosView({ perfil, onToast }: Props) {
  const [items, setItems] = useState<Miembro[]>([]);
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Miembro | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Miembro | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ms, ps, cs] = await Promise.all([listMiembros(), listPlanes(), listCoaches()]);
      setItems(ms);
      setPlanes(ps.filter((p) => p.activo || ms.some((m) => m.plan_id === p.id)));
      setCoaches(cs);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((m) =>
      [m.nombre, m.apellido, m.documento, m.telefono, m.email, m.plan?.nombre ?? "", m.coach ? fullName(m.coach.nombre, m.coach.apellido) : ""]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [items, search]);

  const isAdmin = perfil.rol === "admin";

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMiembro(deleteTarget.id);
      onToast("Miembro eliminado", "success");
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
          <div className="search-box">
            <Search aria-hidden />
            <input
              className="search-input"
              aria-label="Buscar miembros"
              placeholder="Buscar por nombre, documento, teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            <RefreshCw /> Actualizar
          </button>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus /> Nuevo miembro
        </button>
      </div>

      {error && (
        <div className="alert-banner" role="alert">
          <AlertTriangle />
          <span>No se pudieron cargar los miembros: {error}</span>
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <h2 className="section-title">
            <Users className="inline-icon" /> {filtered.length} miembro(s)
          </h2>
        </div>

        {loading ? (
          <div className="empty">Cargando miembros...</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <Users />
            <p>{items.length === 0 ? "Aún no hay miembros registrados." : "No hay resultados para la búsqueda."}</p>
          </div>
        ) : (
          <div className="table-wrap" role="region" aria-label="Lista de miembros" tabIndex={0}>
            <table className="data">
              <thead>
                <tr>
                  <th>Miembro</th>
                  <th>Contacto</th>
                  <th>Plan</th>
                  <th>Coach</th>
                  <th>Estado</th>
                  <th>Inicio</th>
                  <th>
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div className="identity">
                        <div className="avatar">{initials(m.nombre, m.apellido)}</div>
                        <div>
                          <div className="cell-main">{fullName(m.nombre, m.apellido)}</div>
                          <div className="cell-sub">{m.documento || m.email || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{m.telefono || "—"}</div>
                      <div className="cell-sub">{m.email || ""}</div>
                    </td>
                    <td>{m.plan?.nombre || <span className="cell-sub">Sin plan</span>}</td>
                    <td>{m.coach ? fullName(m.coach.nombre, m.coach.apellido) : <span className="cell-sub">Sin coach</span>}</td>
                    <td>
                      <span className={estadoBadge(m.estado)}>{m.estado}</span>
                    </td>
                    <td>{fmtDate(m.fecha_inicio)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Editar ${fullName(m.nombre, m.apellido)}`}
                          onClick={() => {
                            setEditing(m);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Eliminar ${fullName(m.nombre, m.apellido)}`}
                            onClick={() => setDeleteTarget(m)}
                          >
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <MiembroModal
          miembro={editing}
          planes={planes}
          coaches={coaches}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            onToast(editing ? "Miembro actualizado" : "Miembro creado", "success");
            void load();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Eliminar miembro"
          message={`¿Eliminar a ${fullName(deleteTarget.nombre, deleteTarget.apellido)}? Se borrarán también sus asistencias y datos asociados. Esta acción no se puede deshacer.`}
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </div>
  );
}
