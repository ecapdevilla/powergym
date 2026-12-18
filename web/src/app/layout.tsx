import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PowerGym — Sistema de gestión de gimnasio",
  description: "Gestión integral para gimnasios: miembros, planes, asistencias, rutinas, inventario, ventas y finanzas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={jakarta.className}>
        {children}
        <footer aria-label="Crédito de desarrollo" className="app-footer">
          Desarrollado por el Ing. Estiben Rafael Capdevilla Pacheco
        </footer>
      </body>
    </html>
  );
}
