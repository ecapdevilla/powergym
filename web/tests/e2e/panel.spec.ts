import { test, expect, type Page, type Route } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * E2E autenticado del panel con Supabase simulado por intercepción de red.
 * No toca el proyecto Supabase real: /auth/v1 y /rest/v1 se responden en memoria.
 */

const USER_ID = "00000000-0000-4000-8000-0000000000a1";
const PLAN_ID = "11111111-1111-4111-8111-111111111104";
const COACH_ID = "22222222-2222-4222-8222-222222222201";
const MEMBER_ID = "33333333-3333-4333-8333-333333333301";

function fakeJwt(payload: Record<string, unknown>) {
  const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${enc({ alg: "HS256", typ: "JWT" })}.${enc(payload)}.firma-demo`;
}

const session = {
  access_token: fakeJwt({ sub: USER_ID, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 }),
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: "refresh-demo",
  user: {
    id: USER_ID,
    aud: "authenticated",
    role: "authenticated",
    email: "admin@powergym.test",
    email_confirmed_at: "2026-01-01T00:00:00.000Z",
    phone: "",
    confirmed_at: "2026-01-01T00:00:00.000Z",
    last_sign_in_at: "2026-01-01T00:00:00.000Z",
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { nombre: "Admin PowerGym" },
    identities: [],
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    is_anonymous: false,
  },
};

function makeState() {
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  return {
    perfil: { id: USER_ID, nombre: "Admin PowerGym", email: "admin@powergym.test", rol: "admin", telefono: "3000000000", activo: true },
    planes: [
      {
        id: PLAN_ID,
        nombre: "Plan Mensual Básico",
        descripcion: "Acceso 30 días",
        precio: 80000,
        duracion_dias: 30,
        caracteristicas: ["Acceso 30 días", "Lockers", "2 clases grupales"],
        activo: true,
      },
      {
        id: "11111111-1111-4111-8111-111111111105",
        nombre: "Plan Premium",
        descripcion: "Acceso ilimitado y asesoría",
        precio: 120000,
        duracion_dias: 30,
        caracteristicas: ["Acceso ilimitado", "Asesoría nutricional"],
        activo: true,
      },
    ],
    coaches: [
      {
        id: COACH_ID,
        perfil_id: null,
        nombre: "Carlos",
        apellido: "Rodríguez",
        telefono: "3001234567",
        email: "coach@powergym.test",
        especialidad: "Fuerza",
        experiencia_anios: 5,
        certificaciones: ["Entrenamiento personal"],
        horario_inicio: "06:00:00",
        horario_fin: "18:00:00",
        dias_laborales: ["lunes", "miercoles", "viernes"],
        activo: true,
      },
    ],
    miembros: [
      {
        id: MEMBER_ID,
        perfil_id: null,
        nombre: "Ana",
        apellido: "García",
        documento: "1234567890",
        telefono: "3001112233",
        email: "ana@ejemplo.com",
        fecha_nacimiento: "1995-05-10",
        plan_id: PLAN_ID,
        coach_id: COACH_ID,
        fecha_inicio: today,
        estado: "activo",
        notas: "Cliente preferencial",
        creado_en: new Date().toISOString(),
        plan: { id: PLAN_ID, nombre: "Plan Mensual Básico", precio: 80000 },
        coach: { id: COACH_ID, nombre: "Carlos", apellido: "Rodríguez" },
      },
    ],
    asistencias: [
      { id: "a1", miembro_id: MEMBER_ID, fecha: today, hora_entrada: `${today}T08:00:00.000Z`, hora_salida: null, notas: "", miembro: { id: MEMBER_ID, nombre: "Ana", apellido: "García" } },
    ],
    ventas: [
      {
        id: "v1",
        fecha: `${month}-10T12:00:00.000Z`,
        miembro_id: MEMBER_ID,
        cliente_nombre: "",
        metodo_pago: "efectivo",
        subtotal: 50000,
        descuento: 0,
        total: 50000,
        notas: "",
        venta_items: [{ producto_id: "prod1", nombre_producto: "Agua 500ml", cantidad: 1, precio_unitario: 5000, subtotal: 5000 }],
        miembro: { id: MEMBER_ID, nombre: "Ana", apellido: "García" },
      },
    ],
    pagos: [
      { id: "p1", miembro_id: MEMBER_ID, monto: 80000, metodo_pago: "efectivo", fecha: `${month}-05T12:00:00.000Z`, notas: "", miembro: { id: MEMBER_ID, nombre: "Ana", apellido: "García" } },
    ],
    gastos: [{ id: "g1", fecha: `${month}-03`, categoria: "Mantenimiento", descripcion: "Revisión de equipos", monto: 20000, notas: "" }],
    productos: [
      { id: "prod1", nombre: "Agua 500ml", categoria: "Bebidas", sku: "AGUA", precio_venta: 5000, costo: 2000, stock: 5, stock_minimo: 10, proveedor: "Local", activo: true },
      { id: "prod2", nombre: "Proteína Whey", categoria: "Suplementos", sku: "WHEY", precio_venta: 120000, costo: 80000, stock: 15, stock_minimo: 5, proveedor: "Sport", activo: true },
    ],
    rutinas: [
      {
        id: "r1",
        nombre: "Rutina Fuerza",
        descripcion: "Full body",
        tipo: "fuerza",
        dificultad: "principiante",
        duracion_min: 45,
        ejercicios: [{ nombre: "Sentadilla", series: 4, repeticiones: "10", descanso: "90s" }],
        asignada_a: MEMBER_ID,
        coach_id: COACH_ID,
        activo: true,
        miembro: { id: MEMBER_ID, nombre: "Ana", apellido: "García" },
      },
    ],
    recordatorios: [
      {
        id: "rec1",
        miembro_id: MEMBER_ID,
        tipo: "pago",
        mensaje: "Renovar plan mensual",
        estado: "pendiente",
        programado_para: null,
        enviado_en: null,
        creado_en: new Date().toISOString(),
        miembro: { id: MEMBER_ID, nombre: "Ana", apellido: "García", telefono: "3001112233" },
      },
    ],
    configuracion: { id: 1, nombre_gimnasio: "PowerGym", direccion: "Calle 1", telefono: "3000000000", email: "info@powergym.test", horario: "L-V 6-22" },
  };
}

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "*",
    "access-control-max-age": "600",
  };
}

async function mockSupabase(page: Page) {
  const state = makeState();

  const fulfill = (route: Route, body: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
    route.fulfill({
      status,
      headers: { ...corsHeaders(), "content-type": "application/json", ...extraHeaders },
      body: status === 204 ? "" : JSON.stringify(body),
    });

  const single = (route: Route) => (route.request().headers()["accept"] || "").includes("vnd.pgrst.object+json");

  await page.route("**/auth/v1/**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: corsHeaders() });
    const url = new URL(req.url());
    if (url.pathname.endsWith("/token")) return fulfill(route, session);
    if (url.pathname.endsWith("/logout")) return route.fulfill({ status: 204, headers: corsHeaders() });
    if (url.pathname.endsWith("/user")) return fulfill(route, session.user);
    return fulfill(route, {});
  });

  await page.route("**/rest/v1/**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: corsHeaders() });
    const url = new URL(req.url());
    const rest = url.pathname.split("/rest/v1/")[1] || "";
    const table = rest.split("/")[0];
    const method = req.method();
    const rows: Record<string, unknown>[] =
      table === "perfiles"
        ? [state.perfil]
        : table === "configuracion"
          ? [state.configuracion]
          : (state as unknown as Record<string, Record<string, unknown>[]>)[table] || [];

    if (rest.startsWith("rpc/")) {
      if (rest === "rpc/registrar_venta" && method === "POST") {
        const payload = req.postDataJSON() as { p_items?: { producto_id: string; cantidad: number }[]; p_metodo_pago?: string; p_descuento?: number };
        for (const it of payload.p_items || []) {
          const prod = state.productos.find((p) => p.id === it.producto_id);
          if (prod) prod.stock = Math.max(0, Number(prod.stock) - it.cantidad);
        }
        const total = (payload.p_items || []).reduce((acc, it) => {
          const prod = state.productos.find((p) => p.id === it.producto_id);
          return acc + Number(prod?.precio_venta || 0) * it.cantidad;
        }, 0) - Number(payload.p_descuento || 0);
        state.ventas.unshift({
          id: "v-pos-001",
          fecha: new Date().toISOString(),
          miembro_id: MEMBER_ID,
          cliente_nombre: "",
          metodo_pago: payload.p_metodo_pago || "efectivo",
          subtotal: total + Number(payload.p_descuento || 0),
          descuento: Number(payload.p_descuento || 0),
          total,
          notas: "",
          venta_items: [],
          miembro: { id: MEMBER_ID, nombre: "Ana", apellido: "García" },
        });
        return fulfill(route, "v-pos-001");
      }
      return fulfill(route, null);
    }

    if (method === "HEAD") {
      return route.fulfill({ status: 200, headers: { ...corsHeaders(), "content-range": `0-${Math.max(0, rows.length - 1)}/${rows.length}` }, body: "" });
    }
    if (method === "POST") {
      let body: Record<string, unknown> = {};
      try { body = req.postDataJSON(); } catch { body = {}; }
      const created = { id: crypto.randomUUID(), ...body };
      if (Array.isArray((state as unknown as Record<string, unknown[]>)[table])) {
        (state as unknown as Record<string, Record<string, unknown>[]>)[table].push(created);
      }
      return fulfill(route, single(route) ? created : [created], 201);
    }
    if (method === "PATCH" || method === "DELETE") return fulfill(route, null, 204);

    let filtered = rows;
    const idEq = url.searchParams.get("id")?.replace(/^eq\./, "");
    if (idEq) filtered = filtered.filter((r) => String(r.id) === idEq);
    if (single(route)) return fulfill(route, filtered[0] ?? null);
    return fulfill(route, filtered);
  });
}

async function login(page: Page) {
  await mockSupabase(page);
  await page.goto("/");
  await page.getByLabel("Correo").fill("admin@powergym.test");
  await page.getByLabel("Contraseña").fill("clave-demo-123");
  await page.getByRole("button", { name: /^entrar$/i }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

test.describe("Panel autenticado (Supabase simulado)", () => {
  test("login, dashboard y navegación por Miembros, Planes y Coaches sin violaciones axe", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await login(page);
    await expect(page.getByText("Miembros activos")).toBeVisible();
    await expect(page.getByText("Ana García")).toBeVisible();
    await expect(page.getByText("Agua 500ml")).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Miembros", exact: true }).first().click();
    await expect(page.getByRole("columnheader", { name: "Miembro" })).toBeVisible();
    await expect(page.getByText("Plan Mensual Básico").first()).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Planes", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "Plan Premium" })).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Coaches", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "Carlos Rodríguez" })).toBeVisible();
    await expectNoAxeViolations(page);

    expect(errors).toEqual([]);
  });

  test("los modales atrapan el foco, cierran con Escape y restauran el foco", async ({ page }) => {
    await login(page);
    await page.getByRole("button", { name: "Miembros", exact: true }).first().click();
    await expect(page.getByRole("columnheader", { name: "Miembro" })).toBeVisible();

    const trigger = page.getByRole("button", { name: /Nuevo miembro/i });
    await trigger.click();
    const modal = page.locator(".modal");
    await expect(modal).toBeVisible();
    await expect(page.locator("#modal-title")).toHaveText("Nuevo miembro");
    const focusInside = () => page.evaluate(() => Boolean(document.querySelector(".modal")?.contains(document.activeElement)));
    expect(await focusInside()).toBe(true);

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await focusInside(), `foco escapó del modal tras Tab #${i + 1}`).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
    const focusedText = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.textContent ?? "");
    expect(focusedText).toMatch(/Nuevo miembro/i);
  });

  test("módulos F2: Asistencia, Rutinas, Inventario, Ventas POS, Finanzas, Recordatorios y Configuración con axe", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(err.message));
    await login(page);

    await page.getByRole("button", { name: "Asistencia", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Registro de hoy/i })).toBeVisible();
    await expect(page.getByText("En el gimnasio").first()).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Rutinas", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Rutina Fuerza" })).toBeVisible();
    await expect(page.getByText(/Sentadilla/)).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Inventario", exact: true }).click();
    await expect(page.getByRole("columnheader", { name: "Producto" })).toBeVisible();
    await expect(page.getByText("Agua 500ml").first()).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Ventas", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Productos/i })).toBeVisible();
    await page.getByRole("button", { name: /Agregar Agua 500ml al carrito/i }).click();
    await page.getByRole("button", { name: /Cobrar/i }).click();
    await expect(page.getByRole("status")).toContainText("Venta registrada");
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Finanzas", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Pagos de membresía/i })).toBeVisible();
    await expect(page.getByText("Revisión de equipos").first()).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Recordatorios", exact: true }).click();
    await expect(page.getByText("Renovar plan mensual").first()).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "Configuración", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Datos del gimnasio/i })).toBeVisible();
    await expect(page.getByText("admin@powergym.test").first()).toBeVisible();
    await expectNoAxeViolations(page);

    expect(errors).toEqual([]);
  });
});
