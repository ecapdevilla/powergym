"use client";

import { useState } from "react";
import { AlertTriangle, Save } from "lucide-react";
import type { Plan } from "@/lib/types";
import { savePlan, type PlanInput } from "@/lib/data";
import { errMsg } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";

type Props = {
  plan: Plan | null;
  onClose: () => void;
  onSaved: () => void;
};

export function PlanModal({ plan, onClose, onSaved }: Props) {
  const [nombre, setNombre] = useState(plan?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(plan?.descripcion ?? "");
  const [precio, setPrecio] = useState(String(plan?.precio ?? ""));
  const [duracion, setDuracion] = useState(String(plan?.duracion_dias ?? "30"));
  const [caracteristicas, setCaracteristicas] = useState((plan?.caracteristicas ?? []).join("\n"));
  const [activo, setActivo] = useState(plan?.activo ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const precioNum = Number(precio);
    const duracionNum = Number(duracion);
    if (!nombre.trim()) {
      setError("El nombre del plan es obligatorio.");
      return;
    }
    if (!Number.isFinite(precioNum) || precioNum < 0) {
      setError("El precio debe ser un número mayor o igual a 0.");
      return;
    }
    if (!Number.isInteger(duracionNum) || duracionNum <= 0) {
      setError("La duración debe ser un número entero de días mayor a 0.");
      return;
    }
    const input: PlanInput = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: precioNum,
      duracion_dias: duracionNum,
      caracteristicas: caracteristicas
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      activo,
    };
    setSaving(true);
    try {
      await savePlan(plan?.id ?? null, input);
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog title={plan ? "Editar plan" : "Nuevo plan"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && (
            <div className="auth-error" role="alert">
              <AlertTriangle />
              <span>{error}</span>
            </div>
          )}
          <div className="field">
            <label htmlFor="plan-nombre">Nombre</label>
            <input id="plan-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required disabled={saving} />
          </div>
          <div className="field">
            <label htmlFor="plan-desc">Descripción</label>
            <input id="plan-desc" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} disabled={saving} />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="plan-precio">Precio (COP)</label>
              <input id="plan-precio" type="number" min="0" step="100" value={precio} onChange={(e) => setPrecio(e.target.value)} required disabled={saving} />
            </div>
            <div className="field">
              <label htmlFor="plan-duracion">Duración (días)</label>
              <input id="plan-duracion" type="number" min="1" step="1" value={duracion} onChange={(e) => setDuracion(e.target.value)} required disabled={saving} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="plan-caract">Características (una por línea)</label>
            <textarea id="plan-caract" value={caracteristicas} onChange={(e) => setCaracteristicas(e.target.value)} disabled={saving} />
          </div>
          <label className="check-row" htmlFor="plan-activo">
            <input id="plan-activo" type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} disabled={saving} />
            <span>Plan activo (visible para asignación)</span>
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
