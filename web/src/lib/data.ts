import { getSupabase } from "./supabase/client";
import type { Coach, DashboardStats, Miembro, Plan, Producto } from "./types";
import { monthStartISO, todayISO } from "./utils";

function ensure<T>(data: T | null, error: { message: string } | null): T {
  if (error) throw new Error(error.message);
  if (data === null) throw new Error("Respuesta vacía de Supabase");
  return data;
}

/* ------------------------------------------------------------------ */
/* Perfiles                                                            */
/* ------------------------------------------------------------------ */

export async function getPerfil(userId: string) {
  const sb = getSupabase();
  const { data, error } = await sb.from("perfiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data as import("./types").Perfil | null;
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export async function loadDashboardData(): Promise<DashboardStats> {
  const sb = getSupabase();
  const today = todayISO();
  const monthStart = monthStartISO();

  const [miembrosRes, asistRes, ventasRes, pagosRes, gastosRes, productosRes, planesRes, coachesRes] = await Promise.all([
    sb
      .from("miembros")
      .select("id,nombre,apellido,estado,creado_en,plan:planes(id,nombre,precio)")
      .order("creado_en", { ascending: false }),
    sb.from("asistencias").select("id", { count: "exact", head: true }).eq("fecha", today),
    sb.from("ventas").select("total").gte("fecha", `${monthStart}T00:00:00`),
    sb.from("pagos").select("monto").gte("fecha", `${monthStart}T00:00:00`),
    sb.from("gastos").select("monto").gte("fecha", monthStart),
    sb.from("productos").select("id,nombre,stock,stock_minimo,activo").eq("activo", true),
    sb.from("planes").select("id,activo"),
    sb.from("coaches").select("id,activo"),
  ]);

  const miembros = ensure(miembrosRes.data ?? [], miembrosRes.error) as unknown as DashboardStats["miembrosRecientes"];
  const ventas = ensure(ventasRes.data ?? [], ventasRes.error) as { total: number }[];
  const pagos = ensure(pagosRes.data ?? [], pagosRes.error) as { monto: number }[];
  const gastos = ensure(gastosRes.data ?? [], gastosRes.error) as { monto: number }[];
  const productos = ensure(productosRes.data ?? [], productosRes.error) as unknown as Pick<
    Producto,
    "id" | "nombre" | "stock" | "stock_minimo"
  >[];
  const planes = ensure(planesRes.data ?? [], planesRes.error) as { id: string; activo: boolean }[];
  const coaches = ensure(coachesRes.data ?? [], coachesRes.error) as { id: string; activo: boolean }[];
  if (asistRes.error) throw new Error(asistRes.error.message);

  const lowStock = productos.filter((p) => p.stock <= p.stock_minimo);
  const ingresosMes =
    ventas.reduce((s, v) => s + Number(v.total ?? 0), 0) + pagos.reduce((s, p) => s + Number(p.monto ?? 0), 0);
  const gastosMes = gastos.reduce((s, g) => s + Number(g.monto ?? 0), 0);

  return {
    miembrosActivos: miembros.filter((m) => m.estado === "activo").length,
    totalMiembros: miembros.length,
    asistenciasHoy: asistRes.count ?? 0,
    ingresosMes,
    gastosMes,
    stockBajo: lowStock.length,
    planesActivos: planes.filter((p) => p.activo).length,
    coachesActivos: coaches.filter((c) => c.activo).length,
    miembrosRecientes: miembros.slice(0, 5),
    productosStockBajo: lowStock.slice(0, 5),
  };
}

/* ------------------------------------------------------------------ */
/* Miembros                                                            */
/* ------------------------------------------------------------------ */

export type MiembroInput = {
  nombre: string;
  apellido: string;
  documento: string;
  telefono: string;
  email: string;
  fecha_nacimiento: string | null;
  plan_id: string | null;
  coach_id: string | null;
  fecha_inicio: string;
  estado: Miembro["estado"];
  notas: string;
};

export async function listMiembros(): Promise<Miembro[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("miembros")
    .select("*, plan:planes(id,nombre,precio), coach:coaches(id,nombre,apellido)")
    .order("creado_en", { ascending: false });
  return ensure(data, error) as unknown as Miembro[];
}

export async function saveMiembro(id: string | null, input: MiembroInput): Promise<Miembro> {
  const sb = getSupabase();
  if (id) {
    const { data, error } = await sb.from("miembros").update(input).eq("id", id).select("*").single();
    return ensure(data, error) as unknown as Miembro;
  }
  const { data, error } = await sb.from("miembros").insert(input).select("*").single();
  return ensure(data, error) as unknown as Miembro;
}

export async function deleteMiembro(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("miembros").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Planes                                                             */
/* ------------------------------------------------------------------ */

export type PlanInput = {
  nombre: string;
  descripcion: string;
  precio: number;
  duracion_dias: number;
  caracteristicas: string[];
  activo: boolean;
};

export async function listPlanes(): Promise<Plan[]> {
  const sb = getSupabase();
  const { data, error } = await sb.from("planes").select("*").order("precio", { ascending: true });
  return ensure(data, error) as unknown as Plan[];
}

export async function savePlan(id: string | null, input: PlanInput): Promise<Plan> {
  const sb = getSupabase();
  if (id) {
    const { data, error } = await sb.from("planes").update(input).eq("id", id).select("*").single();
    return ensure(data, error) as unknown as Plan;
  }
  const { data, error } = await sb.from("planes").insert(input).select("*").single();
  return ensure(data, error) as unknown as Plan;
}

export async function deletePlan(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("planes").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Coaches                                                            */
/* ------------------------------------------------------------------ */

export type CoachInput = {
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
  especialidad: string;
  experiencia_anios: number;
  certificaciones: string[];
  horario_inicio: string | null;
  horario_fin: string | null;
  dias_laborales: string[];
  activo: boolean;
};

export async function listCoaches(): Promise<Coach[]> {
  const sb = getSupabase();
  const { data, error } = await sb.from("coaches").select("*").order("nombre", { ascending: true });
  return ensure(data, error) as unknown as Coach[];
}

export async function saveCoach(id: string | null, input: CoachInput): Promise<Coach> {
  const sb = getSupabase();
  if (id) {
    const { data, error } = await sb.from("coaches").update(input).eq("id", id).select("*").single();
    return ensure(data, error) as unknown as Coach;
  }
  const { data, error } = await sb.from("coaches").insert(input).select("*").single();
  return ensure(data, error) as unknown as Coach;
}

export async function deleteCoach(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("coaches").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
