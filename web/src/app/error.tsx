"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  console.error("Error de aplicación:", error.digest ?? "sin digest");
  return (
    <main className="screen-center">
      <div className="auth-card" role="alert">
        <div className="auth-icon danger">
          <AlertTriangle />
        </div>
        <h1 className="auth-title">Algo salió mal</h1>
        <p className="auth-sub">
          Ocurrió un error inesperado al cargar esta sección. Puedes intentar de nuevo sin perder tu sesión.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          <RefreshCw /> Reintentar
        </button>
      </div>
    </main>
  );
}
