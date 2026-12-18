"use client";

import { useState } from "react";
import { Dumbbell, LogIn, LogOut, AlertTriangle, ShieldAlert, Loader2, Database } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";

function Brand() {
  return (
    <div className="auth-brand">
      <div className="auth-logo">
        <Dumbbell />
      </div>
      <div>
        <h1 className="auth-title">PowerGym</h1>
        <div className="auth-sub">Sistema de gestión de gimnasio</div>
      </div>
    </div>
  );
}

export function LoadingScreen({ label = "Cargando..." }: { label?: string }) {
  return (
    <div className="screen-center" role="main">
      <div className="loading-wrap" role="status" aria-live="polite">
        <div className="spinner" />
        <div>{label}</div>
      </div>
    </div>
  );
}

export function ConfigScreen() {
  return (
    <div className="screen-center" role="main">
      <div className="auth-card">
        <div className="auth-logo">
          <Database />
        </div>
        <h1 className="auth-title">Falta configurar Supabase</h1>
        <p className="auth-sub">
          Crea <code>web/.env.local</code> a partir de <code>.env.local.example</code> y define:
        </p>
        <pre className="config-pre">
          {`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...`}
        </pre>
        <div className="auth-footer">
          Después reinicia el servidor con <code>npm run dev</code>.
        </div>
      </div>
    </div>
  );
}

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        const msg = authError.message.toLowerCase();
        if (msg.includes("invalid login credentials")) {
          setError("Correo o contraseña incorrectos.");
        } else if (msg.includes("email not confirmed")) {
          setError("Debes confirmar tu correo antes de entrar. Revisa tu bandeja.");
        } else {
          setError("No se pudo iniciar sesión. Intenta de nuevo.");
        }
      }
    } catch {
      setError("No se pudo conectar con Supabase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-center" role="main">
      <form className="auth-card" onSubmit={submit} noValidate>
        <Brand />
        <p className="auth-sub">Inicia sesión con la cuenta que te asignó el administrador del gimnasio.</p>

        {error && (
          <div className="auth-error" role="alert">
            <AlertTriangle />
            <span>{error}</span>
          </div>
        )}

        <div className="auth-form">
          <div className="field">
            <label htmlFor="email">Correo</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              disabled={loading}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              disabled={loading}
              required
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? <Loader2 className="spin-icon" /> : <LogIn />}
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </div>

        <div className="auth-footer">
          ¿Sin acceso? El administrador debe crear tu usuario en Supabase Auth y asignarte un perfil.
          <br />
          <a href="/privacidad">Política de privacidad</a>
        </div>
      </form>
    </div>
  );
}

export function NoProfileScreen({
  email,
  reason,
  onSignOut,
}: {
  email?: string;
  reason: "missing" | "inactive";
  onSignOut: () => void;
}) {
  return (
    <div className="screen-center" role="main">
      <div className="auth-card">
        <div className="auth-logo">
          <ShieldAlert />
        </div>
        <h1 className="auth-title">Acceso no habilitado</h1>
        <p className="auth-sub">
          {reason === "inactive"
            ? "Tu perfil está inactivo. Contacta al administrador del gimnasio para reactivarlo."
            : "Tu cuenta existe en Supabase Auth, pero aún no tiene un perfil activo en PowerGym. Pide al administrador que te asigne un rol."}
        </p>
        {email && <p className="auth-sub">Sesión iniciada como: {email}</p>}
        <button type="button" className="btn btn-primary" onClick={onSignOut}>
          <LogOut /> Cerrar sesión
        </button>
      </div>
    </div>
  );
}
