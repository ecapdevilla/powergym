"use client";

import { useState } from "react";
import { AlertTriangle, Save } from "lucide-react";
import type { Coach } from "@/lib/types";
import { saveCoach, type CoachInput } from "@/lib/data";
import { errMsg, validateEmail, validatePhone } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";

const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];

type Props = {
  coach: Coach | null;
  onClose: () => void;
  onSaved: () => void;
};

export function CoachModal({ coach, onClose, onSaved }: Props) {
  const [nombre, setNombre] = useState(coach?.nombre ?? "");
  const [apellido, setApellido] = useState(coach?.apellido ?? "");
  const [telefono, setTelefono] = useState(coach?.telefono ?? "");
  const [email, setEmail] = useState(coach?.email ?? "");
  const [especialidad, setEspecialidad] = useState(coach?.especialidad ?? "");
  const [experiencia, setExperiencia] = useState(String(coach?.experiencia_anios ?? 0));
  const [certificaciones, setCertificaciones] = useState((coach?.certificaciones ?? []).join(", "));
  const [horarioInicio, setHorarioInicio] = useState(coach?.horario_inicio?.slice(0, 5) ?? "");
  const [horarioFin, setHorarioFin] = useState(coach?.horario_fin?.slice(0, 5) ?? "");
  const [dias, setDias] = useState<string[]>(coach?.dias_laborales ?? []);
  const [activo, setActivo] = useState(coach?.activo ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDia = (dia: string) => {
    setDias((prev) => (prev.includes(dia) ? prev.filter((d) => d !== dia) : [...prev, dia]));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const exp = Number(experiencia);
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
    if (!Number.isInteger(exp) || exp < 0) {
      setError("La experiencia debe ser un número entero mayor o igual a 0.");
      return;
    }
    if (horarioInicio && horarioFin && horarioFin <= horarioInicio) {
      setError("La hora de fin debe ser posterior a la hora de inicio.");
      return;
    }
    const input: CoachInput = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      telefono: telefono.trim(),
      email: email.trim(),
      especialidad: especialidad.trim(),
      experiencia_anios: exp,
      certificaciones: certificaciones
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      horario_inicio: horarioInicio || null,
      horario_fin: horarioFin || null,
      dias_laborales: dias,
      activo,
    };
    setSaving(true);
    try {
      await saveCoach(coach?.id ?? null, input);
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog title={coach ? "Editar coach" : "Nuevo coach"} onClose={onClose}>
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
              <label htmlFor="coach-nombre">Nombre</label>
              <input id="coach-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="coach-apellido">Apellido</label>
              <input id="coach-apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} disabled={saving} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="coach-tel">Teléfono</label>
              <input id="coach-tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="coach-email">Correo</label>
              <input id="coach-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={saving} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="coach-especialidad">Especialidad</label>
              <input id="coach-especialidad" value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="coach-exp">Experiencia (años)</label>
              <input id="coach-exp" type="number" min="0" step="1" value={experiencia} onChange={(e) => setExperiencia(e.target.value)} disabled={saving} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="coach-cert">Certificaciones (separadas por coma)</label>
            <input id="coach-cert" value={certificaciones} onChange={(e) => setCertificaciones(e.target.value)} disabled={saving} />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="coach-inicio">Hora de inicio</label>
              <input id="coach-inicio" type="time" value={horarioInicio} onChange={(e) => setHorarioInicio(e.target.value)} disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="coach-fin">Hora de fin</label>
              <input id="coach-fin" type="time" value={horarioFin} onChange={(e) => setHorarioFin(e.target.value)} disabled={saving} />
            </div>
          </div>
          <fieldset className="fieldset">
            <legend>Días laborales</legend>
            <div className="checks-grid">
              {DIAS.map((dia) => (
                <label key={dia} className="check-row" htmlFor={`dia-${dia}`}>
                  <input
                    id={`dia-${dia}`}
                    type="checkbox"
                    checked={dias.includes(dia)}
                    onChange={() => toggleDia(dia)}
                    disabled={saving}
                  />
                  <span className="capitalize">{dia}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="check-row" htmlFor="coach-activo">
            <input id="coach-activo" type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} disabled={saving} />
            <span>Coach activo</span>
          </label>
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
