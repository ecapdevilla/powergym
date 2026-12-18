export type Rol = "admin" | "coach" | "miembro";

export type Perfil = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  telefono: string;
  activo: boolean;
  creado_en?: string;
};

export type Plan = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracion_dias: number;
  caracteristicas: string[];
  activo: boolean;
  creado_en?: string;
  actualizado_en?: string;
};

export type Coach = {
  id: string;
  perfil_id: string | null;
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
  creado_en?: string;
  actualizado_en?: string;
};

export type Miembro = {
  id: string;
  perfil_id: string | null;
  nombre: string;
  apellido: string;
  documento: string;
  telefono: string;
  email: string;
  fecha_nacimiento: string | null;
  plan_id: string | null;
  coach_id: string | null;
  fecha_inicio: string;
  estado: "activo" | "inactivo" | "suspendido";
  notas: string;
  creado_en?: string;
  actualizado_en?: string;
  plan?: Pick<Plan, "id" | "nombre" | "precio"> | null;
  coach?: Pick<Coach, "id" | "nombre" | "apellido"> | null;
};

export type Producto = {
  id: string;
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

export type Asistencia = {
  id: string;
  miembro_id: string;
  fecha: string;
  hora_entrada: string;
  hora_salida: string | null;
  notas: string;
  miembro?: Pick<Miembro, "id" | "nombre" | "apellido"> | null;
};

export type Venta = {
  id: string;
  fecha: string;
  miembro_id: string | null;
  cliente_nombre: string;
  metodo_pago: string;
  subtotal: number;
  descuento: number;
  total: number;
  notas: string;
  creado_en?: string;
};

export type Pago = {
  id: string;
  miembro_id: string;
  monto: number;
  metodo_pago: string;
  fecha: string;
  notas: string;
  miembro?: Pick<Miembro, "id" | "nombre" | "apellido"> | null;
};

export type Gasto = {
  id: string;
  fecha: string;
  categoria: string;
  descripcion: string;
  monto: number;
  notas: string;
};

export type DashboardStats = {
  miembrosActivos: number;
  totalMiembros: number;
  asistenciasHoy: number;
  ingresosMes: number;
  gastosMes: number;
  stockBajo: number;
  planesActivos: number;
  coachesActivos: number;
  miembrosRecientes: Pick<Miembro, "id" | "nombre" | "apellido" | "estado" | "creado_en" | "plan">[];
  productosStockBajo: Pick<Producto, "id" | "nombre" | "stock" | "stock_minimo">[];
};

export type ToastMsg = {
  id: string;
  msg: string;
  type: "success" | "error" | "info";
};
