"use client";

import { useState } from "react";
import { AlertTriangle, Save } from "lucide-react";
import type { Coach, Miembro, Plan } from "@/lib/types";
import { saveMiembro, type MiembroInput } from "@/lib/data";
import { errMsg, todayISO, validateEmail, validatePhone } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";

type Props = {
  miembro: Miembro | null;
  planes: Plan[];
  coaches: Coach[];
  onClose: () => void;
  onSaved: () => void;
};

export function MiembroModal({ miembro, planes, coaches, onClose, onSaved }: Props) {
  const [nombre, setNombre] = useState(miembro?.nombre ?? "");
  const [apellido, setApellido] = useState(miembro?.apellido ?? "");
  const [documento, setDocumento] = useState(miembro?.documento ?? "");
  const [telefono, setTelefono] = useState(miembro?.telefono ?? "");
  const [email, setEmail] = useState(miembro?.email ?? "");
  const [fechaNacimiento, setFechaNacimiento] = useState(miembro?.fecha_nacimiento ?? "");
  const [planId, setPlanId] = useState(miembro?.plan_id ?? "");
  const [coachId, setCoachId] = useState(miembro?.coach_id ?? "");
  const [fechaInicio, setFechaInicio] = useState(miembro?.fecha_inicio ?? todayISO());
  const [estado, setEstado] = useState<Miembro["estado"]>(miembro?.estado ?? "activo");
  const [notas, setNotas] = useState(miembro?.notas ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!nombre.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }
    if (telefono.trim() && !validatePhone(telefono)) {
      setError("El teléfono no es válido.");
      return;
    }
    if (email.trim() && !validateEmail(email)) {
      setError("El correo no es válido.");
      return;
    }
    const input: MiembroInput = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      documento: documento.trim(),
      telefono: telefono.trim(),
      email: email.trim(),
      fecha_nacimiento: fechaNacimiento || null,
      plan_id: planId || null,
      coach_id: coachId || null,
      fecha_inicio: fechaInicio || todayISO(),
      estado,
      notas: notas.trim(),
    };
    setSaving(true);
    try {
      await saveMiembro(miembro?.id ?? null, input);
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog title={miembro ? "Editar miembro" : "Nuevo miembro"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && (
            <div className="auth-error" role="alert">
              <AlertTriangle />
              <span>{error}</span>
            </div>
          )}
          <div className="field-row">
            <div className="field">
              <label htmlFor="miembro-nombre">Nombre</label>
              <input id="miembro-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="miembro-apellido">Apellido</label>
              <input id="miembro-apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} disabled={saving} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="miembro-doc">Documento</label>
              <input id="miembro-doc" value={documento} onChange={(e) => setDocumento(e.target.value)} disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="miembro-tel">Teléfono</label>
              <input id="miembro-tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} disabled={saving} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="miembro-email">Correo</label>
              <input id="miembro-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="miembro-nac">Fecha de nacimiento</label>
              <input id="miembro-nac" type="date" value={fechaNacimiento} onChange={(e) => setFechaNacimiento(e.target.value)} disabled={saving} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="miembro-plan">Plan</label>
              <select id="miembro-plan" value={planId} onChange={(e) => setPlanId(e.target.value)} disabled={saving}>
                <option value="">Sin plan</option>
                {planes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="miembro-coach">Coach</label>
              <select id="miembro-coach" value={coachId} onChange={(e) => setCoachId(e.target.value)} disabled={saving}>
                <option value="">Sin coach</option>
                {coaches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} {c.apellido}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="miembro-inicio">Fecha de inicio</label>
              <input id="miembro-inicio" type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="miembro-estado">Estado</label>
              <select id="miembro-estado" value={estado} onChange={(e) => setEstado(e.target.value as Miembro["estado"])} disabled={saving}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
                <option value="suspendido">Suspendido</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="miembro-notas">Notas</label>
            <textarea id="miembro-notas" value={notas} onChange={(e) => setNotas(e.target.value)} disabled={saving} />
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save /> {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
