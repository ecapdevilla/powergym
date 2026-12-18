import { describe, it, expect } from "vitest";
import {
  estadoLabel,
  fmtDate,
  fmtMoney,
  fmtTime,
  fullName,
  initials,
  parseList,
  rolLabel,
  validateEmail,
  validatePhone,
} from "@/lib/utils";

describe("utilidades de PowerGym", () => {
  it("formatea moneda COP sin decimales", () => {
    expect(fmtMoney(80000)).toContain("80.000");
    expect(fmtMoney(0)).toContain("0");
  });

  it("formatea fechas y horas de forma segura", () => {
    expect(fmtDate("2026-12-18")).not.toBe("—");
    expect(fmtDate("")).toBe("—");
    expect(fmtTime("06:30:00")).toBe("06:30");
    expect(fmtTime(null)).toBe("—");
  });

  it("valida email y teléfono", () => {
    expect(validateEmail("persona@ejemplo.com")).toBe(true);
    expect(validateEmail("invalido")).toBe(false);
    expect(validatePhone("3001234567")).toBe(true);
    expect(validatePhone("+57 300 123 4567")).toBe(true);
    expect(validatePhone("abc")).toBe(false);
  });

  it("construye iniciales, nombre completo y etiquetas", () => {
    expect(initials("ana", "gómez")).toBe("AG");
    expect(initials("")).toBe("?");
    expect(fullName("Ana", "Gómez")).toBe("Ana Gómez");
    expect(estadoLabel("suspendido")).toBe("Suspendido");
    expect(rolLabel("admin")).toBe("Administrador");
    expect(rolLabel("coach")).toBe("Coach");
    expect(rolLabel("miembro")).toBe("Miembro");
  });

  it("parsea listas separadas por coma", () => {
    expect(parseList("Fuerza, Cardio, , Movilidad")).toEqual(["Fuerza", "Cardio", "Movilidad"]);
    expect(parseList("")).toEqual([]);
  });
});
