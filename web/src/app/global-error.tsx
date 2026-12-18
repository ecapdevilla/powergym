"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  console.error("Error global:", error.digest ?? "sin digest");
  return (
    <html lang="es">
      <body>
        <main className="screen-center">
          <div className="auth-card" role="alert">
            <h1 className="auth-title">Error crítico</h1>
            <p className="auth-sub">La aplicación no pudo iniciar correctamente.</p>
            <button type="button" className="btn btn-primary" onClick={() => reset()}>
              Reintentar
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
