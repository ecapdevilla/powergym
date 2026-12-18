"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  UserCog,
  UsersRound,
  Dumbbell,
  Package,
  ShoppingCart,
  Wallet,
  Bell,
  LogOut,
} from "lucide-react";
import type { Perfil, ToastMsg } from "@/lib/types";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { getPerfil } from "@/lib/data";
import { initials, rolLabel, uid, fmtDate } from "@/lib/utils";
import { LoginScreen, LoadingScreen, ConfigScreen, NoProfileScreen } from "./auth-screens";
import { DashboardView } from "./views/DashboardView";
import { MiembrosView } from "./views/MiembrosView";
import { PlanesView } from "./views/PlanesView";
import { CoachesView } from "./views/CoachesView";

export type ViewId = "dashboard" | "miembros" | "planes" | "coaches" | "asistencia" | "rutinas" | "inventario" | "ventas" | "finanzas" | "recordatorios";

const VIEW_META: Record<ViewId, { title: string; sub: string }> = {
  dashboard: { title: "Dashboard", sub: "Resumen del gimnasio" },
  miembros: { title: "Miembros", sub: "Base de miembros y membresías" },
  planes: { title: "Planes", sub: "Catálogo de planes y precios" },
  coaches: { title: "Coaches", sub: "Equipo de entrenadores" },
  asistencia: { title: "Asistencia", sub: "Check-in y check-out" },
  rutinas: { title: "Rutinas", sub: "Planes de entrenamiento" },
  inventario: { title: "Inventario", sub: "Productos y stock" },
  ventas: { title: "Ventas", sub: "Punto de venta" },
  finanzas: { title: "Finanzas", sub: "Ingresos, gastos y utilidad" },
  recordatorios: { title: "Recordatorios", sub: "Mensajes y seguimiento" },
};

const STAFF_NAV: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "miembros", label: "Miembros", icon: Users },
  { id: "planes", label: "Planes", icon: CreditCard },
  { id: "coaches", label: "Coaches", icon: UserCog },
  { id: "asistencia", label: "Asistencia", icon: UsersRound },
  { id: "rutinas", label: "Rutinas", icon: Dumbbell },
  { id: "inventario", label: "Inventario", icon: Package },
  { id: "ventas", label: "Ventas", icon: ShoppingCart },
  { id: "finanzas", label: "Finanzas", icon: Wallet },
  { id: "recordatorios", label: "Recordatorios", icon: Bell },
];

export default function AppShell() {
  const [sessionUser, setSessionUser] = useState<{ id: string; email?: string } | null | undefined>(undefined);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [profileState, setProfileState] = useState<"loading" | "missing" | "inactive" | "ready">("loading");
  const [view, setView] = useState<ViewId>("dashboard");
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const toast = useCallback((msg: string, type: ToastMsg["type"] = "success") => {
    const id = uid();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const sb = getSupabase();
    let alive = true;
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSessionUser(data.session ? { id: data.session.user.id, email: data.session.user.email ?? undefined } : null);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session ? { id: session.user.id, email: session.user.email ?? undefined } : null);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!sessionUser) {
      setPerfil(null);
      setProfileState("loading");
      return;
    }
    let alive = true;
    setProfileState("loading");
    getPerfil(sessionUser.id)
      .then((p) => {
        if (!alive) return;
        if (!p) {
          setPerfil(null);
          setProfileState("missing");
          return;
        }
        setPerfil(p);
        setProfileState(p.activo ? "ready" : "inactive");
      })
      .catch(() => {
        if (!alive) return;
        setPerfil(null);
        setProfileState("missing");
      });
    return () => {
      alive = false;
    };
  }, [sessionUser]);

  const signOut = async () => {
    await getSupabase().auth.signOut();
    setSessionUser(null);
    setPerfil(null);
    setView("dashboard");
  };

  if (!isSupabaseConfigured) return <ConfigScreen />;
  if (sessionUser === undefined) return <LoadingScreen label="Comprobando sesión..." />;
  if (sessionUser === null) return <LoginScreen />;
  if (profileState === "loading") return <LoadingScreen label="Cargando tu perfil..." />;
  if (profileState === "missing" || profileState === "inactive" || !perfil) {
    return (
      <NoProfileScreen
        email={sessionUser.email}
        reason={profileState === "inactive" ? "inactive" : "missing"}
        onSignOut={signOut}
      />
    );
  }

  const isStaff = perfil.rol === "admin" || perfil.rol === "coach";
  const nav = isStaff ? STAFF_NAV : [
    { id: "dashboard" as ViewId, label: "Mi resumen", icon: LayoutDashboard },
  ];
  const meta = VIEW_META[view];

  function renderView() {
    if (!perfil) return null;
    if (!isStaff) {
      return (
        <div className="view">
          <div className="card">
            <div className="identity">
              <div className="avatar lg">{initials(perfil.nombre)}</div>
              <div>
                <h2 className="section-title">Hola, {perfil.nombre || perfil.email}</h2>
                <p className="auth-sub">Sesión de miembro · {perfil.email}</p>
              </div>
            </div>
            <p className="auth-sub mt-12">
              Tu cuenta está activa. Aquí podrás consultar tu plan, asistencias, rutinas y pagos en las próximas
              iteraciones. Mientras tanto, el personal del gimnasio puede ayudarte con cualquier consulta.
            </p>
          </div>
        </div>
      );
    }
    switch (view) {
      case "dashboard":
        return <DashboardView perfil={perfil} onNavigate={(v) => setView(v)} />;
      case "miembros":
        return <MiembrosView perfil={perfil} onToast={toast} />;
      case "planes":
        return <PlanesView perfil={perfil} onToast={toast} />;
      case "coaches":
        return <CoachesView perfil={perfil} onToast={toast} />;
      default: {
        const CurrentIcon = STAFF_NAV.find((n) => n.id === view)?.icon ?? Package;
        return (
          <div className="view">
            <div className="card empty">
              <CurrentIcon />
              <p>
                <strong>{meta.title}</strong> estará disponible en la siguiente iteración (F2).
              </p>
              <p>El esquema de base de datos y la RLS para este módulo ya están definidos.</p>
            </div>
          </div>
        );
      }
    }
  }

  return (
    <>
      <div className="app-root">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <Dumbbell />
            </div>
            <div>
              <div className="sidebar-name">PowerGym</div>
              <div className="sidebar-sub">Gestión de gimnasio</div>
            </div>
          </div>

          <nav className="nav-list" aria-label="Navegación principal">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={"nav-btn" + (view === item.id ? " active" : "")}
                  aria-current={view === item.id ? "page" : undefined}
                  onClick={() => setView(item.id)}
                >
                  <Icon />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <button type="button" className="user-chip" onClick={signOut} aria-label={`Cerrar sesión (${perfil.nombre || perfil.email})`}>
              <div className="user-avatar">{initials(perfil.nombre || perfil.email)}</div>
              <div className="user-info">
                <div className="user-name">{perfil.nombre || perfil.email}</div>
                <div className="user-role">{rolLabel(perfil.rol)} · Cerrar sesión</div>
              </div>
              <LogOut />
            </button>
          </div>
        </aside>

        <div className="main-area">
          <header className="topbar">
            <div>
              <h1 className="topbar-title">{meta.title}</h1>
              <p className="topbar-sub">{meta.sub}</p>
            </div>
            <div className="topbar-user">
              <span>{fmtDate(new Date().toISOString())}</span>
            </div>
          </header>
          <main className="content">{renderView()}</main>
        </div>
      </div>

      <div className="toast-wrap" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={"toast " + t.type}>
            {t.msg}
          </div>
        ))}
      </div>
    </>
  );
}
