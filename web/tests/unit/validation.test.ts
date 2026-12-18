// @vitest-environment node
import { describe, it, expect } from "vitest";
import { getClientIp, isValidEmail, validateCreateUserBody } from "@/lib/validation";

const clave = "ClaveSegura123";

describe("validación de API admin", () => {
  it("valida emails de forma lineal y rechaza formatos inválidos", () => {
    expect(isValidEmail("admin@powergym.test")).toBe(true);
    expect(isValidEmail("a.b+tag@sub.ejemplo.co")).toBe(true);
    expect(isValidEmail("sin-arroba")).toBe(false);
    expect(isValidEmail("@inicio.com")).toBe(false);
    expect(isValidEmail("dos@@correos.com")).toBe(false);
    expect(isValidEmail("sin-punto@dominio")).toBe(false);
    expect(isValidEmail("espacio@correo .com")).toBe(false);
    expect(isValidEmail("a".repeat(250) + "@x.co")).toBe(false);
  });

  it("normaliza y valida el payload de creación de usuario", () => {
    const ok = validateCreateUserBody({
      nombre: "  Coach Demo ",
      email: "  Coach@PowerGym.TEST ",
      password: clave,
      rol: "coach",
      telefono: " 3001234567 ",
    });
    expect(ok).toEqual({
      ok: true,
      data: {
        nombre: "Coach Demo",
        email: "coach@powergym.test",
        password: clave,
        rol: "coach",
        telefono: "3001234567",
      },
    });
  });

  it("rechaza payloads inválidos con mensajes específicos", () => {
    const base = { nombre: "Ana", email: "ana@powergym.test", password: clave, rol: "coach", telefono: "" };
    expect(validateCreateUserBody(null)).toEqual({ ok: false, error: "Cuerpo inválido" });
    expect(validateCreateUserBody({ ...base, nombre: " " })).toEqual({ ok: false, error: "Nombre inválido" });
    expect(validateCreateUserBody({ ...base, email: "mal" })).toEqual({ ok: false, error: "Correo inválido" });
    expect(validateCreateUserBody({ ...base, password: "corta" })).toEqual({
      ok: false,
      error: "La contraseña debe tener entre 8 y 72 caracteres",
    });
    expect(validateCreateUserBody({ ...base, rol: "superadmin" })).toEqual({ ok: false, error: "Rol inválido" });
    expect(validateCreateUserBody({ ...base, telefono: "1".repeat(41) })).toEqual({ ok: false, error: "Teléfono inválido" });
  });

  it("extrae la IP del cliente desde cabeceras proxy", () => {
    expect(getClientIp(new Request("https://powergym.test", { headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" } }))).toBe("203.0.113.9");
    expect(getClientIp(new Request("https://powergym.test", { headers: { "x-real-ip": "198.51.100.7" } }))).toBe("198.51.100.7");
    expect(getClientIp(new Request("https://powergym.test"))).toBe("unknown");
  });
});
