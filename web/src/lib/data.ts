import { getSupabase } from "./supabase/client";
import type {
  Asistencia,
  Coach,
  Configuracion,
  DashboardStats,
  Gasto,
  Miembro,
  Pago,
  Perfil,
  Plan,
  Producto,
  Recordatorio,
  Rutina,
  RutinaEjercicio,
  Venta,
} from "./types";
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

/* ------------------------------------------------------------------ */
/* Asistencia                                                          */
/* ------------------------------------------------------------------ */

export async function listAsistenciasHoy(): Promise<Asistencia[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("asistencias")
    .select("*, miembro:miembros(id,nombre,apellido)")
    .eq("fecha", todayISO())
    .order("hora_entrada", { ascending: false });
  return ensure(data, error) as unknown as Asistencia[];
}

export async function registrarAsistencia(miembroId: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("asistencias").insert({ miembro_id: miembroId });
  if (error) throw new Error(error.message);
}

export async function registrarSalida(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("asistencias").update({ hora_salida: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Rutinas                                                            */
/* ------------------------------------------------------------------ */

export type RutinaInput = {
  nombre: string;
  descripcion: string;
  tipo: Rutina["tipo"];
  dificultad: Rutina["dificultad"];
  duracion_min: number;
  ejercicios: RutinaEjercicio[];
  asignada_a: string | null;
  coach_id: string | null;
  activo: boolean;
};

export async function listRutinas(): Promise<Rutina[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("rutinas")
    .select("*, miembro:miembros(id,nombre,apellido)")
    .order("nombre", { ascending: true });
  return ensure(data, error) as unknown as Rutina[];
}

export async function saveRutina(id: string | null, input: RutinaInput): Promise<Rutina> {
  const sb = getSupabase();
  if (id) {
    const { data, error } = await sb.from("rutinas").update(input).eq("id", id).select("*").single();
    return ensure(data, error) as unknown as Rutina;
  }
  const { data, error } = await sb.from("rutinas").insert(input).select("*").single();
  return ensure(data, error) as unknown as Rutina;
}

export async function deleteRutina(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("rutinas").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Inventario / Productos                                              */
/* ------------------------------------------------------------------ */

export type ProductoInput = {
  nombre: string;
  categoria: string;
  sku: string;
  precio_venta: number;
  costo: number;
  stock: number;
  stock_minimo: number;
  proveedor: string;
  activo: boolean;
};

export async function listProductos(): Promise<Producto[]> {
  const sb = getSupabase();
  const { data, error } = await sb.from("productos").select("*").order("nombre", { ascending: true });
  return ensure(data, error) as unknown as Producto[];
}

export async function saveProducto(id: string | null, input: ProductoInput): Promise<Producto> {
  const sb = getSupabase();
  if (id) {
    const { data, error } = await sb.from("productos").update(input).eq("id", id).select("*").single();
    return ensure(data, error) as unknown as Producto;
  }
  const { data, error } = await sb.from("productos").insert(input).select("*").single();
  return ensure(data, error) as unknown as Producto;
}

export async function deleteProducto(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("productos").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Ventas POS                                                          */
/* ------------------------------------------------------------------ */

export async function listVentas(): Promise<Venta[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("ventas")
    .select("*, venta_items(*), miembro:miembros(id,nombre,apellido)")
    .order("fecha", { ascending: false })
    .limit(50);
  return ensure(data, error) as unknown as Venta[];
}

export type VentaPosInput = {
  items: { producto_id: string; cantidad: number }[];
  metodo_pago: string;
  descuento: number;
  miembro_id: string | null;
  cliente_nombre: string;
  notas: string;
};

export async function registrarVenta(input: VentaPosInput): Promise<string> {
  const sb = getSupabase();
  const { data, error } = await sb.rpc("registrar_venta", {
    p_items: input.items,
    p_metodo_pago: input.metodo_pago,
    p_descuento: input.descuento,
    p_miembro_id: input.miembro_id,
    p_cliente_nombre: input.cliente_nombre,
    p_notas: input.notas,
  });
  if (error) throw new Error(error.message);
  return String(data);
}

/* ------------------------------------------------------------------ */
/* Finanzas: pagos y gastos                                            */
/* ------------------------------------------------------------------ */

export type PagoInput = { miembro_id: string; monto: number; metodo_pago: string; notas: string; periodo_desde: string | null; periodo_hasta: string | null };
export type GastoInput = { fecha: string; categoria: string; descripcion: string; monto: number; notas: string };

export async function listPagos(): Promise<Pago[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("pagos")
    .select("*, miembro:miembros(id,nombre,apellido)")
    .order("fecha", { ascending: false })
    .limit(100);
  return ensure(data, error) as unknown as Pago[];
}

export async function savePago(input: PagoInput): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("pagos").insert(input);
  if (error) throw new Error(error.message);
}

export async function deletePago(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("pagos").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listGastos(): Promise<Gasto[]> {
  const sb = getSupabase();
  const { data, error } = await sb.from("gastos").select("*").order("fecha", { ascending: false }).limit(100);
  return ensure(data, error) as unknown as Gasto[];
}

export async function saveGasto(input: GastoInput): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("gastos").insert(input);
  if (error) throw new Error(error.message);
}

export async function deleteGasto(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("gastos").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Recordatorios                                                       */
/* ------------------------------------------------------------------ */

export type RecordatorioInput = {
  miembro_id: string | null;
  tipo: Recordatorio["tipo"];
  mensaje: string;
  estado: Recordatorio["estado"];
  programado_para: string | null;
};

export async function listRecordatorios(): Promise<Recordatorio[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("recordatorios")
    .select("*, miembro:miembros(id,nombre,apellido,telefono)")
    .order("creado_en", { ascending: false });
  return ensure(data, error) as unknown as Recordatorio[];
}

export async function saveRecordatorio(input: RecordatorioInput): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("recordatorios").insert(input);
  if (error) throw new Error(error.message);
}

export async function marcarRecordatorioEnviado(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("recordatorios").update({ estado: "enviado", enviado_en: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteRecordatorio(id: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("recordatorios").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Configuración y perfiles                                            */
/* ------------------------------------------------------------------ */

export async function getConfiguracion(): Promise<Configuracion> {
  const sb = getSupabase();
  const { data, error } = await sb.from("configuracion").select("*").eq("id", 1).maybeSingle();
  return ensure(data, error) as unknown as Configuracion;
}

export async function updateConfiguracion(input: Omit<Configuracion, "id">): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("configuracion").update(input).eq("id", 1);
  if (error) throw new Error(error.message);
}

export async function listPerfiles(): Promise<Perfil[]> {
  const sb = getSupabase();
  const { data, error } = await sb.from("perfiles").select("*").order("nombre", { ascending: true });
  return ensure(data, error) as unknown as Perfil[];
}
