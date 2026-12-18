export type Rol = "admin" | "coach" | "miembro";

export type CreateUserPayload = {
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
  telefono: string;
};

export type ValidationResult =
  | { ok: true; data: CreateUserPayload }
  | { ok: false; error: string };

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  const at = email.indexOf("@");
  const dot = email.lastIndexOf(".");
  return (
    at > 0 &&
    at === email.lastIndexOf("@") &&
    dot > at + 1 &&
    dot < email.length - 1 &&
    !/\s/.test(email)
  );
}

export function validateCreateUserBody(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") return { ok: false, error: "Cuerpo inválido" };
  const b = body as Record<string, unknown>;
  const nombre = typeof b.nombre === "string" ? b.nombre.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  const rol = typeof b.rol === "string" ? b.rol : "";
  const telefono = typeof b.telefono === "string" ? b.telefono.trim() : "";

  if (!nombre || nombre.length > 120) return { ok: false, error: "Nombre inválido" };
  if (!isValidEmail(email)) return { ok: false, error: "Correo inválido" };
  if (password.length < 8 || password.length > 72) {
    return { ok: false, error: "La contraseña debe tener entre 8 y 72 caracteres" };
  }
  if (rol !== "admin" && rol !== "coach" && rol !== "miembro") return { ok: false, error: "Rol inválido" };
  if (telefono.length > 40) return { ok: false, error: "Teléfono inválido" };

  return { ok: true, data: { nombre, email, password, rol, telefono } };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}
