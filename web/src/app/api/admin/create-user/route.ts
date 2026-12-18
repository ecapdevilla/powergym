import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, validateCreateUserBody } from "@/lib/validation";

export const dynamic = "force-dynamic";

const RATE_LIMIT = 20;
const RATE_WINDOW_SEC = 60;

/**
 * Crea un usuario de Supabase Auth y su perfil en `powergym.perfiles`.
 * Requiere JWT de un administrador activo; la service role solo vive en el servidor.
 * Rate limit: 20 creaciones/minuto por IP+admin (Upstash REST si está configurado,
 * fallback en memoria por instancia).
 */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) {
    return NextResponse.json({ error: "Configuración de servidor incompleta" }, { status: 500 });
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  if (userError || !userData.user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const service = createClient(url, serviceKey, {
    db: { schema: "powergym" },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: perfil, error: perfilError } = await service
    .from("perfiles")
    .select("rol,activo")
    .eq("id", userData.user.id)
    .maybeSingle();
  if (perfilError || !perfil || perfil.rol !== "admin" || !perfil.activo) {
    return NextResponse.json({ error: "Solo un administrador activo puede crear usuarios" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = await checkRateLimit(`admin-create-user:${ip}:${userData.user.id}`, {
    limit: RATE_LIMIT,
    windowSec: RATE_WINDOW_SEC,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Demasiadas solicitudes. Intenta de nuevo en un minuto." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec ?? RATE_WINDOW_SEC) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }
  const parsed = validateCreateUserBody(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { nombre, email, password, rol, telefono } = parsed.data;

  const { data: created, error: createError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nombre },
  });
  if (createError || !created.user) {
    const exists = createError?.message.toLowerCase().includes("already");
    return NextResponse.json(
      { error: exists ? "El correo ya está registrado" : "No se pudo crear el usuario" },
      { status: exists ? 409 : 400 }
    );
  }

  const { error: insertError } = await service.from("perfiles").insert({
    id: created.user.id,
    nombre,
    email,
    rol,
    telefono,
    activo: true,
  });
  if (insertError) {
    await service.auth.admin.deleteUser(created.user.id).catch(() => undefined);
    return NextResponse.json({ error: "No se pudo guardar el perfil" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: created.user.id }, { status: 201 });
}
