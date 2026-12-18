import Link from "next/link";
import { connection } from "next/server";

export default async function NotFound() {
  await connection();
  return (
    <main className="screen-center">
      <div className="auth-card">
        <h1 className="auth-title">Página no encontrada</h1>
        <p className="auth-sub">La dirección que buscas no existe o fue movida.</p>
        <Link href="/" className="btn btn-primary">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
