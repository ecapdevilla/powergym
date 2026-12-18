"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Plus, RefreshCw, Save, Trash2, TrendingDown, Wallet } from "lucide-react";
import type { Gasto, Miembro, Pago, Perfil, ToastMsg, Venta } from "@/lib/types";
import { deleteGasto, deletePago, listGastos, listMiembros, listPagos, listVentas, saveGasto, savePago } from "@/lib/data";
import { errMsg, fmtDate, fmtMoney, fullName, monthStartISO, todayISO } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };
const METODOS = ["efectivo", "tarjeta", "transferencia", "nequi", "daviplata"];

function PagoModal({ miembros, onClose, onSaved }: { miembros: Miembro[]; onClose: () => void; onSaved: () => void }) {
  const [miembroId, setMiembroId] = useState("");
  const [monto, setMonto] = useState("");
  const [metodo, setMetodo] = useState("efectivo");
  const [desde, setDesde] = useState(todayISO());
  const [hasta, setHasta] = useState("");
  const [notas, setNotas] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const m = Number(monto);
    if (!miembroId) return setError("Selecciona un miembro.");
    if (!Number.isFinite(m) || m <= 0) return setError("El monto debe ser mayor a 0.");
    setSaving(true);
    try {
      await savePago({ miembro_id: miembroId, monto: m, metodo_pago: metodo, notas: notas.trim(), periodo_desde: desde || null, periodo_hasta: hasta || null });
      onSaved();
    } catch (err) { setError(errMsg(err)); } finally { setSaving(false); }
  };
  return (
    <ModalDialog title="Registrar pago de membresía" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && <div className="auth-error" role="alert"><AlertTriangle /><span>{error}</span></div>}
          <div className="field"><label htmlFor="pago-miembro">Miembro</label><select id="pago-miembro" value={miembroId} onChange={(e) => setMiembroId(e.target.value)} required disabled={saving}><option value="">Selecciona...</option>{miembros.map((m) => <option key={m.id} value={m.id}>{fullName(m.nombre, m.apellido)}</option>)}</select></div>
          <div className="field-row">
            <div className="field"><label htmlFor="pago-monto">Monto (COP)</label><input id="pago-monto" type="number" min="1" step="100" value={monto} onChange={(e) => setMonto(e.target.value)} required disabled={saving} /></div>
            <div className="field"><label htmlFor="pago-metodo">Método de pago</label><select id="pago-metodo" value={metodo} onChange={(e) => setMetodo(e.target.value)} disabled={saving}>{METODOS.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="pago-desde">Periodo desde</label><input id="pago-desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} disabled={saving} /></div>
            <div className="field"><label htmlFor="pago-hasta">Periodo hasta</label><input id="pago-hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} disabled={saving} /></div>
          </div>
          <div className="field"><label htmlFor="pago-notas">Notas</label><input id="pago-notas" value={notas} onChange={(e) => setNotas(e.target.value)} disabled={saving} /></div>
        </div>
        <div className="modal-foot"><button type="button" className="btn" onClick={onClose} disabled={saving}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={saving}><Save /> {saving ? "Guardando..." : "Guardar pago"}</button></div>
      </form>
    </ModalDialog>
  );
}

function GastoModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [fecha, setFecha] = useState(todayISO());
  const [categoria, setCategoria] = useState("General");
  const [descripcion, setDescripcion] = useState("");
  const [monto, setMonto] = useState("");
  const [notas, setNotas] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const m = Number(monto);
    if (!descripcion.trim()) return setError("La descripción es obligatoria.");
    if (!Number.isFinite(m) || m <= 0) return setError("El monto debe ser mayor a 0.");
    setSaving(true);
    try { await saveGasto({ fecha: fecha || todayISO(), categoria: categoria.trim() || "General", descripcion: descripcion.trim(), monto: m, notas: notas.trim() }); onSaved(); }
    catch (err) { setError(errMsg(err)); } finally { setSaving(false); }
  };
  return (
    <ModalDialog title="Registrar gasto" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && <div className="auth-error" role="alert"><AlertTriangle /><span>{error}</span></div>}
          <div className="field-row">
            <div className="field"><label htmlFor="gasto-fecha">Fecha</label><input id="gasto-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} disabled={saving} /></div>
            <div className="field"><label htmlFor="gasto-cat">Categoría</label><input id="gasto-cat" value={categoria} onChange={(e) => setCategoria(e.target.value)} disabled={saving} /></div>
          </div>
          <div className="field"><label htmlFor="gasto-desc">Descripción</label><input id="gasto-desc" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required disabled={saving} /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="gasto-monto">Monto (COP)</label><input id="gasto-monto" type="number" min="1" step="100" value={monto} onChange={(e) => setMonto(e.target.value)} required disabled={saving} /></div>
            <div className="field"><label htmlFor="gasto-notas">Notas</label><input id="gasto-notas" value={notas} onChange={(e) => setNotas(e.target.value)} disabled={saving} /></div>
          </div>
        </div>
        <div className="modal-foot"><button type="button" className="btn" onClick={onClose} disabled={saving}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={saving}><Save /> {saving ? "Guardando..." : "Guardar gasto"}</button></div>
      </form>
    </ModalDialog>
  );
}

export function FinanzasView({ perfil, onToast }: Props) {
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [periodo, setPeriodo] = useState<"month" | "all">("month");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagoOpen, setPagoOpen] = useState(false);
  const [gastoOpen, setGastoOpen] = useState(false);
  const [delTarget, setDelTarget] = useState<{ kind: "pago" | "gasto"; id: string; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const isAdmin = perfil.rol === "admin";

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ps, gs, vs, ms] = await Promise.all([listPagos(), listGastos(), listVentas(), listMiembros()]);
      setPagos(ps); setGastos(gs); setVentas(vs); setMiembros(ms);
    } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const start = monthStartISO();
  const inPeriod = (iso: string) => periodo === "all" || (iso ?? "").slice(0, 10) >= start;
  const ventasF = ventas.filter((v) => inPeriod(v.fecha));
  const pagosF = pagos.filter((p) => inPeriod(p.fecha));
  const gastosF = gastos.filter((g) => inPeriod(g.fecha));
  const ingresosVentas = ventasF.reduce((s, v) => s + Number(v.total), 0);
  const ingresosPagos = pagosF.reduce((s, p) => s + Number(p.monto), 0);
  const totalIngresos = ingresosVentas + ingresosPagos;
  const totalGastos = gastosF.reduce((s, g) => s + Number(g.monto), 0);
  const utilidad = totalIngresos - totalGastos;

  const confirmDelete = async () => {
    if (!delTarget) return;
    setDeleting(true);
    try {
      if (delTarget.kind === "pago") await deletePago(delTarget.id); else await deleteGasto(delTarget.id);
      onToast(delTarget.kind === "pago" ? "Pago eliminado" : "Gasto eliminado", "success");
      setDelTarget(null);
      await load();
    } catch (e) { onToast(errMsg(e), "error"); } finally { setDeleting(false); }
  };

  return (
    <div className="view">
      <div className="view-actions">
        <div className="view-actions-group">
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}><RefreshCw /> Actualizar</button>
          <div className="field"><label className="sr-only" htmlFor="fin-periodo">Periodo</label><select id="fin-periodo" className="search-input" value={periodo} onChange={(e) => setPeriodo(e.target.value as "month" | "all")}><option value="month">Este mes</option><option value="all">Todo el tiempo</option></select></div>
        </div>
        {isAdmin && (
          <div className="view-actions-group">
            <button type="button" className="btn btn-success" onClick={() => setPagoOpen(true)}><Plus /> Nuevo pago</button>
            <button type="button" className="btn btn-danger" onClick={() => setGastoOpen(true)}><Plus /> Nuevo gasto</button>
          </div>
        )}
      </div>

      {error && <div className="alert-banner" role="alert"><AlertTriangle /><span>No se pudieron cargar las finanzas: {error}</span></div>}

      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">Ingresos ({periodo === "month" ? "mes" : "total"})</span><span className="stat-value stat-accent">{fmtMoney(totalIngresos)}</span><span className="stat-hint">Ventas {fmtMoney(ingresosVentas)} · Pagos {fmtMoney(ingresosPagos)}</span></div>
        <div className="stat-card"><span className="stat-label">Gastos</span><span className="stat-value stat-danger">{fmtMoney(totalGastos)}</span></div>
        <div className="stat-card"><span className="stat-label">Utilidad</span><span className={"stat-value " + (utilidad >= 0 ? "stat-success" : "stat-danger")}>{fmtMoney(utilidad)}</span></div>
        <div className="stat-card"><span className="stat-label">Pagos registrados</span><span className="stat-value">{pagosF.length}</span></div>
      </div>

      <section className="card" aria-labelledby="fin-pagos-title">
        <div className="card-head"><h2 className="section-title" id="fin-pagos-title"><Wallet className="inline-icon" /> Pagos de membresía</h2><span className="badge badge-success">{pagosF.length}</span></div>
        {loading ? <div className="empty">Cargando pagos...</div> : pagosF.length === 0 ? <div className="empty"><p>No hay pagos en el periodo.</p></div> : (
          <div className="table-wrap" role="region" aria-label="Tabla de pagos de membresía" tabIndex={0}>
            <table className="data">
              <thead><tr><th>Fecha</th><th>Miembro</th><th>Método</th><th>Monto</th>{isAdmin && <th><span className="sr-only">Acciones</span></th>}</tr></thead>
              <tbody>
                {pagosF.map((p) => (
                  <tr key={p.id}>
                    <td>{fmtDate(p.fecha)}</td>
                    <td className="cell-main">{p.miembro ? fullName(p.miembro.nombre, p.miembro.apellido) : "Miembro"}</td>
                    <td><span className="badge badge-info">{p.metodo_pago}</span></td>
                    <td>{fmtMoney(p.monto)}</td>
                    {isAdmin && <td><div className="row-actions"><button type="button" className="icon-btn" aria-label={`Eliminar pago de ${p.miembro ? fullName(p.miembro.nombre, p.miembro.apellido) : "miembro"}`} onClick={() => setDelTarget({ kind: "pago", id: p.id, label: `pago de ${fmtMoney(p.monto)}` })}><Trash2 /></button></div></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="fin-gastos-title">
        <div className="card-head"><h2 className="section-title" id="fin-gastos-title"><TrendingDown className="inline-icon" /> Gastos</h2><span className="badge badge-danger">{gastosF.length}</span></div>
        {loading ? <div className="empty">Cargando gastos...</div> : gastosF.length === 0 ? <div className="empty"><p>No hay gastos en el periodo.</p></div> : (
          <div className="table-wrap" role="region" aria-label="Tabla de gastos" tabIndex={0}>
            <table className="data">
              <thead><tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Monto</th>{isAdmin && <th><span className="sr-only">Acciones</span></th>}</tr></thead>
              <tbody>
                {gastosF.map((g) => (
                  <tr key={g.id}>
                    <td>{fmtDate(g.fecha)}</td>
                    <td><span className="badge badge-muted">{g.categoria}</span></td>
                    <td className="cell-main">{g.descripcion}</td>
                    <td>{fmtMoney(g.monto)}</td>
                    {isAdmin && <td><div className="row-actions"><button type="button" className="icon-btn" aria-label={`Eliminar gasto ${g.descripcion}`} onClick={() => setDelTarget({ kind: "gasto", id: g.id, label: g.descripcion })}><Trash2 /></button></div></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {pagoOpen && <PagoModal miembros={miembros} onClose={() => setPagoOpen(false)} onSaved={() => { setPagoOpen(false); onToast("Pago registrado", "success"); void load(); }} />}
      {gastoOpen && <GastoModal onClose={() => setGastoOpen(false)} onSaved={() => { setGastoOpen(false); onToast("Gasto registrado", "success"); void load(); }} />}
      {delTarget && <ConfirmDialog title="Eliminar movimiento" message={`¿Eliminar ${delTarget.label}?`} busy={deleting} onCancel={() => setDelTarget(null)} onConfirm={() => void confirmDelete()} />}
    </div>
  );
}
