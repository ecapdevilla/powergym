"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Bell, CheckCheck, MessageCircle, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import type { Miembro, Perfil, Recordatorio, ToastMsg } from "@/lib/types";
import { deleteRecordatorio, listMiembros, listRecordatorios, marcarRecordatorioEnviado, saveRecordatorio, type RecordatorioInput } from "@/lib/data";
import { errMsg, fmtDateTime, fullName } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };
const TIPOS: Recordatorio["tipo"][] = ["pago", "inactividad", "cumpleanos", "promocion", "manual"];

function RecordatorioModal({ miembros, onClose, onSaved }: { miembros: Miembro[]; onClose: () => void; onSaved: () => void }) {
  const [miembroId, setMiembroId] = useState("");
  const [tipo, setTipo] = useState<Recordatorio["tipo"]>("manual");
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState<Recordatorio["estado"]>("pendiente");
  const [programado, setProgramado] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!mensaje.trim()) return setError("El mensaje es obligatorio.");
    const input: RecordatorioInput = { miembro_id: miembroId || null, tipo, mensaje: mensaje.trim(), estado, programado_para: programado ? new Date(programado).toISOString() : null };
    setSaving(true);
    try { await saveRecordatorio(input); onSaved(); } catch (err) { setError(errMsg(err)); } finally { setSaving(false); }
  };
  return (
    <ModalDialog title="Nuevo recordatorio" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && <div className="auth-error" role="alert"><AlertTriangle /><span>{error}</span></div>}
          <div className="field-row">
            <div className="field"><label htmlFor="rec-miembro">Miembro</label><select id="rec-miembro" value={miembroId} onChange={(e) => setMiembroId(e.target.value)} disabled={saving}><option value="">Sin miembro</option>{miembros.map((m) => <option key={m.id} value={m.id}>{fullName(m.nombre, m.apellido)}</option>)}</select></div>
            <div className="field"><label htmlFor="rec-tipo">Tipo</label><select id="rec-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as Recordatorio["tipo"])} disabled={saving}>{TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
          </div>
          <div className="field"><label htmlFor="rec-msg">Mensaje</label><textarea id="rec-msg" value={mensaje} onChange={(e) => setMensaje(e.target.value)} required disabled={saving} /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="rec-estado">Estado</label><select id="rec-estado" value={estado} onChange={(e) => setEstado(e.target.value as Recordatorio["estado"])} disabled={saving}><option value="pendiente">Pendiente</option><option value="programado">Programado</option><option value="enviado">Enviado</option></select></div>
            <div className="field"><label htmlFor="rec-prog">Programado para</label><input id="rec-prog" type="datetime-local" value={programado} onChange={(e) => setProgramado(e.target.value)} disabled={saving} /></div>
          </div>
        </div>
        <div className="modal-foot"><button type="button" className="btn" onClick={onClose} disabled={saving}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={saving}><Save /> {saving ? "Guardando..." : "Guardar"}</button></div>
      </form>
    </ModalDialog>
  );
}

export function RecordatoriosView({ onToast }: Props) {
  const [items, setItems] = useState<Recordatorio[]>([]);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Recordatorio | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try { const [rs, ms] = await Promise.all([listRecordatorios(), listMiembros()]); setItems(rs); setMiembros(ms); }
    catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const marcar = async (id: string) => {
    setBusy(true);
    try { await marcarRecordatorioEnviado(id); onToast("Recordatorio marcado como enviado", "success"); await load(); }
    catch (e) { onToast(errMsg(e), "error"); } finally { setBusy(false); }
  };
  const borrar = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await deleteRecordatorio(deleteTarget.id); onToast("Recordatorio eliminado", "success"); setDeleteTarget(null); await load(); }
    catch (e) { onToast(errMsg(e), "error"); } finally { setDeleting(false); }
  };

  const pendientes = items.filter((r) => r.estado === "pendiente").length;
  const enviados = items.filter((r) => r.estado === "enviado").length;

  return (
    <div className="view">
      <div className="view-actions">
        <button type="button" className="btn" onClick={() => void load()} disabled={loading}><RefreshCw /> Actualizar</button>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus /> Nuevo recordatorio</button>
      </div>
      {error && <div className="alert-banner" role="alert"><AlertTriangle /><span>No se pudieron cargar los recordatorios: {error}</span></div>}
      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">Total</span><span className="stat-value stat-accent">{items.length}</span></div>
        <div className="stat-card"><span className="stat-label">Pendientes</span><span className="stat-value stat-warning">{pendientes}</span></div>
        <div className="stat-card"><span className="stat-label">Enviados</span><span className="stat-value stat-success">{enviados}</span></div>
        <div className="stat-card"><span className="stat-label">Programados</span><span className="stat-value">{items.filter((r) => r.estado === "programado").length}</span></div>
      </div>
      <div className="card">
        <div className="card-head"><h2 className="section-title"><Bell className="inline-icon" /> Recordatorios</h2></div>
        {loading ? <div className="empty">Cargando recordatorios...</div> : items.length === 0 ? <div className="empty"><Bell /><p>No hay recordatorios registrados.</p></div> : (
          <div className="table-wrap" role="region" aria-label="Lista de recordatorios" tabIndex={0}>
            <table className="data">
              <thead><tr><th>Miembro</th><th>Tipo</th><th>Mensaje</th><th>Estado</th><th>Creado</th><th><span className="sr-only">Acciones</span></th></tr></thead>
              <tbody>
                {items.map((r) => {
                  const tel = (r.miembro?.telefono ?? "").replace(/\D/g, "");
                  const wa = tel.length >= 10 ? `https://wa.me/${tel}?text=${encodeURIComponent(r.mensaje)}` : null;
                  return (
                    <tr key={r.id}>
                      <td className="cell-main">{r.miembro ? fullName(r.miembro.nombre, r.miembro.apellido) : "General"}</td>
                      <td><span className="badge badge-info">{r.tipo}</span></td>
                      <td>{r.mensaje}</td>
                      <td><span className={"badge " + (r.estado === "enviado" ? "badge-success" : r.estado === "pendiente" ? "badge-warning" : "badge-muted")}>{r.estado}</span></td>
                      <td>{fmtDateTime(r.creado_en)}</td>
                      <td>
                        <div className="row-actions">
                          {wa && <a className="icon-btn" href={wa} target="_blank" rel="noopener" aria-label={`Enviar por WhatsApp a ${r.miembro ? fullName(r.miembro.nombre, r.miembro.apellido) : "miembro"}`}><MessageCircle /></a>}
                          {r.estado !== "enviado" && <button type="button" className="icon-btn" aria-label={`Marcar como enviado: ${r.mensaje}`} onClick={() => void marcar(r.id)} disabled={busy}><CheckCheck /></button>}
                          <button type="button" className="icon-btn" aria-label={`Eliminar recordatorio: ${r.mensaje}`} onClick={() => setDeleteTarget(r)}><Trash2 /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modalOpen && <RecordatorioModal miembros={miembros} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); onToast("Recordatorio creado", "success"); void load(); }} />}
      {deleteTarget && <ConfirmDialog title="Eliminar recordatorio" message="¿Eliminar este recordatorio? Esta acción no se puede deshacer." busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void borrar()} />}
    </div>
  );
}
