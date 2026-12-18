import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const ROLES = new Set(["admin", "coach", "miembro"]);

type Body = {
  nombre?: unknown;
  email?: unknown;
  password?: unknown;
  rol?: unknown;
  telefono?: unknown;
};

/**
 * Crea un usuario de Supabase Auth y su perfil en `powergym.perfiles`.
 * Requiere JWT de un administrador activo; la service role solo vive en el servidor.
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

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const rol = typeof body.rol === "string" ? body.rol : "";
  const telefono = typeof body.telefono === "string" ? body.telefono.trim() : "";

  if (!nombre || nombre.length > 120) return NextResponse.json({ error: "Nombre inválido" }, { status: 400 });
  const at = email.indexOf("@");
  const dot = email.lastIndexOf(".");
  const validEmail =
    email.length > 0 &&
    email.length <= 254 &&
    at > 0 &&
    at === email.lastIndexOf("@") &&
    dot > at + 1 &&
    dot < email.length - 1 &&
    !/\s/.test(email);
  if (!validEmail) {
    return NextResponse.json({ error: "Correo inválido" }, { status: 400 });
  }
  if (password.length < 8 || password.length > 72) {
    return NextResponse.json({ error: "La contraseña debe tener entre 8 y 72 caracteres" }, { status: 400 });
  }
  if (!ROLES.has(rol)) return NextResponse.json({ error: "Rol inválido" }, { status: 400 });
  if (telefono.length > 40) return NextResponse.json({ error: "Teléfono inválido" }, { status: 400 });

  const { data: created, error: createError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nombre },
  });
  if (createError || !created.user) {
    const msg = createError?.message.toLowerCase().includes("already") ? "El correo ya está registrado" : "No se pudo crear el usuario";
    return NextResponse.json({ error: msg }, { status: msg.includes("registrado") ? 409 : 400 });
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
