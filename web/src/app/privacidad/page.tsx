import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Política de privacidad | PowerGym",
  description: "Política de privacidad del sistema de gestión de gimnasio PowerGym: datos tratados, finalidad, seguridad y derechos.",
};

export default async function PrivacidadPage() {
  await connection();
  return (
    <main className="privacy-page">
      <div className="privacy-wrap">
        <div className="privacy-top">
          <Link href="/" className="privacy-back">
            ← Volver al inicio
          </Link>
          <span className="privacy-date">Actualizada: 18 de diciembre de 2026</span>
        </div>

        <h1 className="privacy-h1">Política de privacidad</h1>
        <p className="privacy-p privacy-intro">
          Cómo se tratan los datos personales en el sistema de gestión PowerGym.
        </p>

        <section className="privacy-card">
          <h2 className="privacy-h2">1. Datos que se tratan</h2>
          <ul className="privacy-p privacy-list">
            <li>Miembros: nombre, apellido, documento, teléfono, email, fecha de nacimiento y notas.</li>
            <li>Operación: plan, coach asignado, asistencias, rutinas, pagos, ventas y gastos.</li>
            <li>Acceso: correo electrónico, rol y registros de sesión gestionados por Supabase Auth.</li>
          </ul>
        </section>

        <section className="privacy-card">
          <h2 className="privacy-h2">2. Finalidad y base</h2>
          <p className="privacy-p">
            Los datos se usan para administrar la membresía, registrar pagos y ventas, controlar el acceso y hacer
            seguimiento del entrenamiento. La base es la relación comercial y el consentimiento del usuario al
            registrarse en el gimnasio.
          </p>
        </section>

        <section className="privacy-card">
          <h2 className="privacy-h2">3. Seguridad y proveedores</h2>
          <p className="privacy-p">
            La información se almacena en Supabase (PostgreSQL con Row Level Security por rol) y la aplicación se aloja
            en Vercel con HTTPS. Las llaves sensibles se usan solo en el servidor y nunca se exponen en el navegador.
          </p>
        </section>

        <section className="privacy-card">
          <h2 className="privacy-h2">4. Conservación y derechos</h2>
          <p className="privacy-p">
            Los datos se conservan mientras dure la relación comercial o sean necesarios para fines contables y legales.
            Puedes solicitar actualización, corrección o eliminación de tus datos a través del gimnasio.
          </p>
        </section>

        <p className="privacy-p privacy-footer">
          <Link href="/" className="privacy-back">
            Ir al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}
