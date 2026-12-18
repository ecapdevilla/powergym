"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import { ModalDialog } from "./ModalDialog";

type Props = {
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({ title, message, confirmLabel = "Eliminar", busy, onCancel, onConfirm }: Props) {
  return (
    <ModalDialog title={title} onClose={onCancel} size="sm">
      <div className="modal-body">
        <div className="alert-banner" role="alert">
          <AlertTriangle />
          <span>{message}</span>
        </div>
      </div>
      <div className="modal-foot">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          Cancelar
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
          <Trash2 /> {busy ? "Procesando..." : confirmLabel}
        </button>
      </div>
    </ModalDialog>
  );
}
