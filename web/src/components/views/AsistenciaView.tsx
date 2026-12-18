"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Clock, LogIn, LogOut, RefreshCw, UsersRound } from "lucide-react";
import type { Asistencia, Miembro, Perfil, ToastMsg } from "@/lib/types";
import { listAsistenciasHoy, listMiembros, registrarAsistencia, registrarSalida } from "@/lib/data";
import { errMsg, fmtTime, fullName, initials } from "@/lib/utils";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };

export function AsistenciaView({ onToast }: Props) {
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
  const [seleccion, setSeleccion] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ms, as] = await Promise.all([listMiembros(), listAsistenciasHoy()]);
      setMiembros(ms.filter((m) => m.estado === "activo"));
      setAsistencias(as);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const entrar = async () => {
    if (!seleccion) return;
    const dup = asistencias.find((a) => a.miembro_id === seleccion && !a.hora_salida);
    if (dup) {
      onToast("Ese miembro ya tiene una entrada abierta hoy", "info");
      return;
    }
    setSaving(true);
    try {
      await registrarAsistencia(seleccion);
      onToast("Entrada registrada", "success");
      setSeleccion("");
      await load();
    } catch (e) {
      onToast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const salir = async (id: string) => {
    setSaving(true);
    try {
      await registrarSalida(id);
      onToast("Salida registrada", "success");
      await load();
    } catch (e) {
      onToast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const abiertas = asistencias.filter((a) => !a.hora_salida).length;

  return (
    <div className="view">
      <div className="view-actions">
        <div className="view-actions-group">
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            <RefreshCw /> Actualizar
          </button>
        </div>
        <div className="view-actions-group">
          <label className="sr-only" htmlFor="asistencia-miembro">Miembro</label>
          <select id="asistencia-miembro" className="search-input" value={seleccion} onChange={(e) => setSeleccion(e.target.value)} disabled={saving}>
            <option value="">Selecciona un miembro...</option>
            {miembros.map((m) => (
              <option key={m.id} value={m.id}>{fullName(m.nombre, m.apellido)}</option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" onClick={() => void entrar()} disabled={!seleccion || saving}>
            <LogIn /> Registrar entrada
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner" role="alert">
          <AlertTriangle />
          <span>No se pudo cargar la asistencia: {error}</span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Asistencias hoy</span>
          <span className="stat-value stat-accent">{asistencias.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Dentro del gimnasio</span>
          <span className="stat-value stat-success">{abiertas}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Miembros activos</span>
          <span className="stat-value">{miembros.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Salidas registradas</span>
          <span className="stat-value">{asistencias.length - abiertas}</span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2 className="section-title"><UsersRound className="inline-icon" /> Registro de hoy</h2>
        </div>
        {loading ? (
          <div className="empty">Cargando asistencias...</div>
        ) : asistencias.length === 0 ? (
          <div className="empty"><Clock /><p>No hay asistencias registradas hoy.</p></div>
        ) : (
          <div className="table-wrap" role="region" aria-label="Asistencias de hoy" tabIndex={0}>
            <table className="data">
              <thead>
                <tr><th>Miembro</th><th>Entrada</th><th>Salida</th><th>Estado</th><th><span className="sr-only">Acciones</span></th></tr>
              </thead>
              <tbody>
                {asistencias.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="identity">
                        <div className="avatar">{initials(a.miembro?.nombre ?? "", a.miembro?.apellido ?? "")}</div>
                        <div className="cell-main">{a.miembro ? fullName(a.miembro.nombre, a.miembro.apellido) : "Miembro"}</div>
                      </div>
                    </td>
                    <td>{fmtTime(a.hora_entrada)}</td>
                    <td>{a.hora_salida ? fmtTime(a.hora_salida) : "—"}</td>
                    <td><span className={"badge " + (a.hora_salida ? "badge-muted" : "badge-success")}>{a.hora_salida ? "Finalizada" : "En el gimnasio"}</span></td>
                    <td>
                      <div className="row-actions">
                        {!a.hora_salida && (
                          <button type="button" className="btn btn-sm" onClick={() => void salir(a.id)} disabled={saving}>
                            <LogOut /> Registrar salida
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
    </div>
  );
}
