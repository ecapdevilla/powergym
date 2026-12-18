// @vitest-environment node
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { GET } from "@/app/api/health/route";

const specPath = fileURLToPath(new URL("../../../docs/openapi.yaml", import.meta.url));
const spec = parse(fs.readFileSync(specPath, "utf8")) as {
  openapi: string;
  paths: Record<string, Record<string, { security?: unknown[]; responses?: Record<string, unknown> }>>;
  components: { schemas: Record<string, { required?: string[]; properties?: Record<string, unknown> }>; securitySchemes: Record<string, unknown> };
};

describe("contrato OpenAPI 3.1 de PowerGym", () => {
  it("declara las rutas, seguridad bearer y respuestas de error", () => {
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.paths["/api/health"]?.get?.responses).toHaveProperty("200");
    const createUser = spec.paths["/api/admin/create-user"]?.post;
    expect(createUser).toBeTruthy();
    expect(createUser?.security).toEqual([{ bearerAuth: [] }]);
    expect(createUser?.responses).toHaveProperty("201");
    for (const code of ["400", "401", "403", "409", "429", "500"]) {
      expect(createUser?.responses).toHaveProperty(code);
    }
    expect(spec.components.securitySchemes.bearerAuth).toMatchObject({ type: "http", scheme: "bearer" });
  });

  it("define esquemas coherentes con la validación runtime", () => {
    expect(spec.components.schemas.HealthResponse.required).toEqual(["status", "service", "commit", "uptime_sec", "timestamp"]);
    expect(spec.components.schemas.CreateUserRequest.required).toEqual(["nombre", "email", "password", "rol"]);
    const props = spec.components.schemas.CreateUserRequest.properties as Record<string, { enum?: string[]; minLength?: number; maxLength?: number }>;
    expect(props.rol.enum).toEqual(["admin", "coach", "miembro"]);
    expect(props.password.minLength).toBe(8);
    expect(props.password.maxLength).toBe(72);
    expect(props.email.maxLength).toBe(254);
  });

  it("la respuesta real de /api/health cumple el esquema y Cache-Control", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.status).toBe("ok");
    expect(body.service).toBe("powergym");
    for (const key of spec.components.schemas.HealthResponse.required ?? []) {
      expect(body).toHaveProperty(key);
    }
    expect(typeof body.uptime_sec).toBe("number");
    expect(Number.isNaN(Date.parse(String(body.timestamp)))).toBe(false);
  });
});
