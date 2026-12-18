"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Boxes, CalendarCheck, RefreshCw, TrendingDown, TrendingUp, UserPlus, Users, Wallet } from "lucide-react";
import type { DashboardStats, Perfil } from "@/lib/types";
import { loadDashboardData } from "@/lib/data";
import { errMsg, fmtMoney, fullName, initials } from "@/lib/utils";
import type { ViewId } from "../app-shell";

export function DashboardView({ perfil, onNavigate }: { perfil: Perfil; onNavigate: (v: ViewId) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await loadDashboardData());
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const utilidad = (stats?.ingresosMes ?? 0) - (stats?.gastosMes ?? 0);

  return (
    <div className="view">
      <div className="view-actions">
        <div>
          <h2 className="section-title">Hola, {perfil.nombre || perfil.email}</h2>
          <p className="topbar-sub">Este es el estado actual de tu gimnasio.</p>
        </div>
        <div className="view-actions-group">
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            <RefreshCw /> Actualizar
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate("miembros")}>
            <UserPlus /> Nuevo miembro
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner" role="alert">
          <AlertTriangle />
          <span>No se pudieron cargar las métricas: {error}</span>
        </div>
      )}

      {loading && !stats ? (
        <div className="card empty">Cargando métricas...</div>
      ) : stats ? (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Miembros activos</span>
              <span className="stat-value stat-accent">{stats.miembrosActivos}</span>
              <span className="stat-hint">{stats.totalMiembros} miembros en total</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Asistencias hoy</span>
              <span className="stat-value stat-success">{stats.asistenciasHoy}</span>
              <span className="stat-hint">Check-in registrados hoy</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Ingresos del mes</span>
              <span className="stat-value">{fmtMoney(stats.ingresosMes)}</span>
              <span className="stat-hint">Ventas + pagos de membresía</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Utilidad del mes</span>
              <span className={"stat-value " + (utilidad >= 0 ? "stat-success" : "stat-danger")}>{fmtMoney(utilidad)}</span>
              <span className="stat-hint">Gastos: {fmtMoney(stats.gastosMes)}</span>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Planes activos</span>
              <span className="stat-value">{stats.planesActivos}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Coaches activos</span>
              <span className="stat-value">{stats.coachesActivos}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Productos en stock bajo</span>
              <span className={"stat-value " + (stats.stockBajo > 0 ? "stat-warning" : "stat-success")}>{stats.stockBajo}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Balance del mes</span>
              <span className={"stat-value " + (utilidad >= 0 ? "stat-success" : "stat-danger")}>
                {utilidad >= 0 ? <TrendingUp /> : <TrendingDown />} {utilidad >= 0 ? "Positivo" : "Negativo"}
              </span>
              <span className="stat-hint">Actualizado con datos reales</span>
            </div>
          </div>

          <div className="two-col">
            <section className="card" aria-labelledby="recent-members-title">
              <div className="card-head">
                <h2 className="section-title" id="recent-members-title">
                  <Users className="inline-icon" /> Miembros recientes
                </h2>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => onNavigate("miembros")}>
                  Ver todos
                </button>
              </div>
              {stats.miembrosRecientes.length === 0 ? (
                <div className="empty">
                  <Users />
                  <p>Aún no hay miembros registrados.</p>
                </div>
              ) : (
                <ul className="list-reset">
                  {stats.miembrosRecientes.map((m) => (
                    <li key={m.id} className="list-row">
                      <div className="identity">
                        <div className="avatar">{initials(m.nombre, m.apellido)}</div>
                        <div>
                          <div className="cell-main">{fullName(m.nombre, m.apellido)}</div>
                          <div className="cell-sub">{m.plan?.nombre || "Sin plan"}</div>
                        </div>
                      </div>
                      <span className={"badge " + (m.estado === "activo" ? "badge-success" : m.estado === "suspendido" ? "badge-warning" : "badge-muted")}>
                        {m.estado}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card" aria-labelledby="stock-alert-title">
              <div className="card-head">
                <h2 className="section-title" id="stock-alert-title">
                  <Boxes className="inline-icon" /> Stock bajo
                </h2>
                <span className="badge badge-warning">{stats.stockBajo} alerta(s)</span>
              </div>
              {stats.productosStockBajo.length === 0 ? (
                <div className="empty">
                  <CalendarCheck />
                  <p>Todo el inventario está por encima del mínimo.</p>
                </div>
              ) : (
                <ul className="list-reset">
                  {stats.productosStockBajo.map((p) => (
                    <li key={p.id} className="list-row">
                      <span className="cell-main">{p.nombre}</span>
                      <span className="badge badge-danger">
                        {p.stock} / mín. {p.stock_minimo}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="card">
            <h2 className="section-title">
              <Wallet className="inline-icon" /> Próximos módulos
            </h2>
            <p className="auth-sub">
              La base de datos y la seguridad por rol ya están listas para Asistencia, Rutinas, Inventario, Ventas,
              Finanzas y Recordatorios. La interfaz de estos módulos se habilitará en la siguiente iteración.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}
