"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Building2, RefreshCw, Save, UserPlus, Users } from "lucide-react";
import type { Configuracion, Perfil, ToastMsg } from "@/lib/types";
import { getConfiguracion, listPerfiles, updateConfiguracion } from "@/lib/data";
import { getSupabase } from "@/lib/supabase/client";
import { errMsg, fmtDate, validateEmail } from "@/lib/utils";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };
const ROLES = ["admin", "coach", "miembro"] as const;

export function ConfiguracionView({ onToast }: Props) {
  const [config, setConfig] = useState<Configuracion | null>(null);
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nombreGym, setNombreGym] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [emailGym, setEmailGym] = useState("");
  const [horario, setHorario] = useState("");

  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoEmail, setNuevoEmail] = useState("");
  const [nuevoPassword, setNuevoPassword] = useState("");
  const [nuevoRol, setNuevoRol] = useState<(typeof ROLES)[number]>("coach");
  const [nuevoTelefono, setNuevoTelefono] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, ps] = await Promise.all([getConfiguracion(), listPerfiles()]);
      setConfig(c); setPerfiles(ps);
      setNombreGym(c.nombre_gimnasio); setDireccion(c.direccion); setTelefono(c.telefono); setEmailGym(c.email); setHorario(c.horario);
    } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const guardarConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateConfiguracion({ nombre_gimnasio: nombreGym.trim() || "PowerGym", direccion: direccion.trim(), telefono: telefono.trim(), email: emailGym.trim(), horario: horario.trim() });
      onToast("Configuración guardada", "success");
      await load();
    } catch (err) { onToast(errMsg(err), "error"); } finally { setSaving(false); }
  };

  const crearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!nuevoNombre.trim()) return setCreateError("El nombre es obligatorio.");
    if (!validateEmail(nuevoEmail)) return setCreateError("El correo no es válido.");
    if (nuevoPassword.length < 8) return setCreateError("La contraseña debe tener al menos 8 caracteres.");
    setCreating(true);
    try {
      const sb = getSupabase();
      const { data: sessionData } = await sb.auth.getSession();
      const token = sessionData.session?.access_token;
      const res = await fetch("/api/admin/create-user", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token ?? ""}` }, body: JSON.stringify({ nombre: nuevoNombre.trim(), email: nuevoEmail.trim(), password: nuevoPassword, rol: nuevoRol, telefono: nuevoTelefono.trim() }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof json.error === "string" ? json.error : "No se pudo crear el usuario");
      onToast("Usuario creado y perfil asignado", "success");
      setNuevoNombre(""); setNuevoEmail(""); setNuevoPassword(""); setNuevoRol("coach"); setNuevoTelefono("");
      await load();
    } catch (err) { setCreateError(errMsg(err)); } finally { setCreating(false); }
  };

  if (loading && !config) return <div className="view"><div className="card empty">Cargando configuración...</div></div>;

  return (
    <div className="view">
      <div className="view-actions">
        <div className="view-actions-group"><button type="button" className="btn" onClick={() => void load()} disabled={loading}><RefreshCw /> Actualizar</button></div>
      </div>
      {error && <div className="alert-banner" role="alert"><AlertTriangle /><span>No se pudo cargar la configuración: {error}</span></div>}

      <div className="two-col">
        <section className="card" aria-labelledby="cfg-gym-title">
          <div className="card-head"><h2 className="section-title" id="cfg-gym-title"><Building2 className="inline-icon" /> Datos del gimnasio</h2></div>
          <form onSubmit={guardarConfig} className="auth-form" noValidate>
            <div className="field"><label htmlFor="cfg-nombre">Nombre del gimnasio</label><input id="cfg-nombre" value={nombreGym} onChange={(e) => setNombreGym(e.target.value)} disabled={saving} /></div>
            <div className="field"><label htmlFor="cfg-dir">Dirección</label><input id="cfg-dir" value={direccion} onChange={(e) => setDireccion(e.target.value)} disabled={saving} /></div>
            <div className="field-row">
              <div className="field"><label htmlFor="cfg-tel">Teléfono</label><input id="cfg-tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} disabled={saving} /></div>
              <div className="field"><label htmlFor="cfg-email">Correo</label><input id="cfg-email" type="email" value={emailGym} onChange={(e) => setEmailGym(e.target.value)} disabled={saving} /></div>
            </div>
            <div className="field"><label htmlFor="cfg-horario">Horario</label><input id="cfg-horario" value={horario} onChange={(e) => setHorario(e.target.value)} placeholder="Lunes a viernes 5:00 a 22:00" disabled={saving} /></div>
            <button type="submit" className="btn btn-primary" disabled={saving}><Save /> {saving ? "Guardando..." : "Guardar configuración"}</button>
          </form>
        </section>

        <section className="card" aria-labelledby="cfg-user-title">
          <div className="card-head"><h2 className="section-title" id="cfg-user-title"><UserPlus className="inline-icon" /> Crear usuario del equipo</h2></div>
          {createError && <div className="auth-error" role="alert"><AlertTriangle /><span>{createError}</span></div>}
          <form onSubmit={crearUsuario} className="auth-form" noValidate>
            <div className="field-row">
              <div className="field"><label htmlFor="nu-nombre">Nombre</label><input id="nu-nombre" value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} required disabled={creating} /></div>
              <div className="field"><label htmlFor="nu-rol">Rol</label><select id="nu-rol" value={nuevoRol} onChange={(e) => setNuevoRol(e.target.value as (typeof ROLES)[number])} disabled={creating}>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
            </div>
            <div className="field"><label htmlFor="nu-email">Correo</label><input id="nu-email" type="email" value={nuevoEmail} onChange={(e) => setNuevoEmail(e.target.value)} required disabled={creating} /></div>
            <div className="field-row">
              <div className="field"><label htmlFor="nu-pass">Contraseña temporal</label><input id="nu-pass" type="password" value={nuevoPassword} onChange={(e) => setNuevoPassword(e.target.value)} required minLength={8} disabled={creating} /></div>
              <div className="field"><label htmlFor="nu-tel">Teléfono</label><input id="nu-tel" value={nuevoTelefono} onChange={(e) => setNuevoTelefono(e.target.value)} disabled={creating} /></div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}><UserPlus /> {creating ? "Creando..." : "Crear usuario"}</button>
          </form>
        </section>
      </div>

      <section className="card" aria-labelledby="cfg-perfiles-title">
        <div className="card-head"><h2 className="section-title" id="cfg-perfiles-title"><Users className="inline-icon" /> Perfiles del sistema</h2><span className="badge badge-info">{perfiles.length}</span></div>
        {perfiles.length === 0 ? <div className="empty"><p>No hay perfiles.</p></div> : (
          <div className="table-wrap" role="region" aria-label="Tabla de perfiles del sistema" tabIndex={0}>
            <table className="data">
              <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Teléfono</th><th>Estado</th><th>Creado</th></tr></thead>
              <tbody>
                {perfiles.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-main">{p.nombre || "—"}</td>
                    <td>{p.email}</td>
                    <td><span className="badge badge-info">{p.rol}</span></td>
                    <td>{p.telefono || "—"}</td>
                    <td><span className={"badge " + (p.activo ? "badge-success" : "badge-muted")}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                    <td>{fmtDate(p.creado_en)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
