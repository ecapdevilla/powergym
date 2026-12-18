"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Minus, Plus, RefreshCw, Receipt, ShoppingCart, Trash2 } from "lucide-react";
import type { Miembro, Perfil, Producto, ToastMsg, Venta } from "@/lib/types";
import { listMiembros, listProductos, listVentas, registrarVenta } from "@/lib/data";
import { errMsg, fmtDateTime, fmtMoney, fullName } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };

const METODOS = ["efectivo", "tarjeta", "transferencia", "nequi", "daviplata"];

export function VentasView({ onToast }: Props) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [cart, setCart] = useState<{ producto_id: string; cantidad: number }[]>([]);
  const [miembroId, setMiembroId] = useState("");
  const [clienteNombre, setClienteNombre] = useState("");
  const [metodo, setMetodo] = useState("efectivo");
  const [descuento, setDescuento] = useState("0");
  const [notas, setNotas] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detalle, setDetalle] = useState<Venta | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ps, ms, vs] = await Promise.all([listProductos(), listMiembros(), listVentas()]);
      setProductos(ps);
      setMiembros(ms);
      setVentas(vs);
    } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const activos = productos.filter((p) => p.activo);
  const subtotal = useMemo(() => cart.reduce((sum, item) => {
    const p = productos.find((x) => x.id === item.producto_id);
    return sum + (p ? Number(p.precio_venta) * item.cantidad : 0);
  }, 0), [cart, productos]);
  const descuentoNum = Number(descuento) || 0;
  const total = Math.max(0, subtotal - descuentoNum);
  const cantEnCarrito = (id: string) => cart.find((c) => c.producto_id === id)?.cantidad ?? 0;

  const add = (p: Producto) => {
    if (p.stock <= cantEnCarrito(p.id)) { onToast("No hay más stock disponible", "info"); return; }
    setCart((prev) => {
      const found = prev.find((c) => c.producto_id === p.id);
      return found ? prev.map((c) => (c.producto_id === p.id ? { ...c, cantidad: c.cantidad + 1 } : c)) : [...prev, { producto_id: p.id, cantidad: 1 }];
    });
  };
  const changeQty = (id: string, delta: number) => {
    const prod = productos.find((p) => p.id === id);
    setCart((prev) => prev.map((c) => (c.producto_id === id ? { ...c, cantidad: Math.max(0, Math.min(c.cantidad + delta, prod?.stock ?? 99)) } : c)).filter((c) => c.cantidad > 0));
  };

  const vender = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return onToast("Agrega al menos un producto al carrito", "error");
    if (descuentoNum < 0 || descuentoNum > subtotal) return onToast("El descuento debe estar entre 0 y el subtotal", "error");
    setSaving(true);
    try {
      await registrarVenta({ items: cart, metodo_pago: metodo, descuento: descuentoNum, miembro_id: miembroId || null, cliente_nombre: clienteNombre.trim(), notas: notas.trim() });
      onToast("Venta registrada y stock actualizado", "success");
      setCart([]); setDescuento("0"); setNotas(""); setMiembroId(""); setClienteNombre("");
      await load();
    } catch (err) { onToast(errMsg(err), "error"); } finally { setSaving(false); }
  };

  return (
    <div className="view">
      <div className="view-actions">
        <div className="view-actions-group">
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}><RefreshCw /> Actualizar</button>
        </div>
        <span className="badge badge-info">{ventas.length} venta(s) reciente(s)</span>
      </div>

      {error && <div className="alert-banner" role="alert"><AlertTriangle /><span>No se pudieron cargar los datos de ventas: {error}</span></div>}

      <div className="two-col">
        <section className="card" aria-labelledby="pos-productos-title">
          <div className="card-head"><h2 className="section-title" id="pos-productos-title"><ShoppingCart className="inline-icon" /> Productos</h2></div>
          {loading ? <div className="empty">Cargando productos...</div> : activos.length === 0 ? <div className="empty"><p>No hay productos activos.</p></div> : (
            <div className="grid-cards">
              {activos.map((p) => (
                <button key={p.id} type="button" className="pos-product" onClick={() => add(p)} disabled={p.stock <= cantEnCarrito(p.id)} aria-label={`Agregar ${p.nombre} al carrito`}>
                  <span className="cell-main">{p.nombre}</span>
                  <span className="plan-price">{fmtMoney(p.precio_venta)}</span>
                  <span className="cell-sub">Stock: {p.stock - cantEnCarrito(p.id)}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="card" aria-labelledby="pos-carrito-title">
          <div className="card-head"><h2 className="section-title" id="pos-carrito-title"><Receipt className="inline-icon" /> Carrito</h2><button type="button" className="btn btn-sm btn-ghost" onClick={() => setCart([])} disabled={cart.length === 0}>Vaciar</button></div>
          {cart.length === 0 ? <div className="empty"><ShoppingCart /><p>El carrito está vacío.</p></div> : (
            <ul className="list-reset">
              {cart.map((item) => {
                const p = productos.find((x) => x.id === item.producto_id);
                if (!p) return null;
                return (
                  <li key={item.producto_id} className="cart-item">
                    <div><div className="cell-main">{p.nombre}</div><div className="cell-sub">{fmtMoney(p.precio_venta)} c/u</div></div>
                    <div className="cart-controls">
                      <button type="button" className="icon-btn" aria-label={`Quitar uno de ${p.nombre}`} onClick={() => changeQty(p.id, -1)}><Minus /></button>
                      <span className="cart-qty">{item.cantidad}</span>
                      <button type="button" className="icon-btn" aria-label={`Agregar uno de ${p.nombre}`} onClick={() => changeQty(p.id, 1)}><Plus /></button>
                      <button type="button" className="icon-btn" aria-label={`Quitar ${p.nombre} del carrito`} onClick={() => setCart((prev) => prev.filter((c) => c.producto_id !== p.id))}><Trash2 /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <form onSubmit={vender} className="auth-form">
            <div className="field-row">
              <div className="field"><label htmlFor="venta-miembro">Miembro</label><select id="venta-miembro" value={miembroId} onChange={(e) => setMiembroId(e.target.value)} disabled={saving}><option value="">Sin miembro</option>{miembros.map((m) => <option key={m.id} value={m.id}>{fullName(m.nombre, m.apellido)}</option>)}</select></div>
              <div className="field"><label htmlFor="venta-metodo">Método de pago</label><select id="venta-metodo" value={metodo} onChange={(e) => setMetodo(e.target.value)} disabled={saving}>{METODOS.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
            </div>
            <div className="field-row">
              <div className="field"><label htmlFor="venta-cliente">Cliente ocasional</label><input id="venta-cliente" value={clienteNombre} onChange={(e) => setClienteNombre(e.target.value)} disabled={saving} /></div>
              <div className="field"><label htmlFor="venta-desc">Descuento (COP)</label><input id="venta-desc" type="number" min="0" step="100" value={descuento} onChange={(e) => setDescuento(e.target.value)} disabled={saving} /></div>
            </div>
            <div className="field"><label htmlFor="venta-notas">Notas</label><input id="venta-notas" value={notas} onChange={(e) => setNotas(e.target.value)} disabled={saving} /></div>
            <div className="cart-total"><span>Subtotal: {fmtMoney(subtotal)}</span><span>Descuento: {fmtMoney(descuentoNum)}</span><strong>Total: {fmtMoney(total)}</strong></div>
            <button type="submit" className="btn btn-primary" disabled={saving || cart.length === 0}>{saving ? "Procesando..." : `Cobrar ${fmtMoney(total)}`}</button>
          </form>
        </section>
      </div>

      <section className="card" aria-labelledby="ventas-hist-title">
        <div className="card-head"><h2 className="section-title" id="ventas-hist-title">Historial reciente</h2></div>
        {ventas.length === 0 ? <div className="empty"><Receipt /><p>Aún no hay ventas registradas.</p></div> : (
          <div className="table-wrap" role="region" aria-label="Historial de ventas" tabIndex={0}>
            <table className="data">
              <thead><tr><th>Fecha</th><th>Cliente</th><th>Método</th><th>Total</th><th><span className="sr-only">Acciones</span></th></tr></thead>
              <tbody>
                {ventas.slice(0, 15).map((v) => (
                  <tr key={v.id}>
                    <td>{fmtDateTime(v.fecha)}</td>
                    <td>{v.miembro ? fullName(v.miembro.nombre, v.miembro.apellido) : v.cliente_nombre || "Cliente ocasional"}</td>
                    <td><span className="badge badge-info">{v.metodo_pago}</span></td>
                    <td className="cell-main">{fmtMoney(v.total)}</td>
                    <td><div className="row-actions"><button type="button" className="btn btn-sm" onClick={() => setDetalle(v)}>Ver recibo</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {detalle && (
        <ModalDialog title="Detalle de venta" onClose={() => setDetalle(null)} size="sm">
          <div className="modal-body">
            <p className="auth-sub">{fmtDateTime(detalle.fecha)} · Pago: {detalle.metodo_pago}</p>
            <p className="auth-sub">Cliente: {detalle.miembro ? fullName(detalle.miembro.nombre, detalle.miembro.apellido) : detalle.cliente_nombre || "Cliente ocasional"}</p>
            <ul className="list-reset">
              {(detalle.venta_items ?? []).map((it, i) => (
                <li key={i} className="list-row"><span>{it.cantidad} × {it.nombre_producto}</span><span>{fmtMoney(it.subtotal)}</span></li>
              ))}
            </ul>
            <div className="cart-total"><span>Subtotal: {fmtMoney(detalle.subtotal)}</span><span>Descuento: {fmtMoney(detalle.descuento)}</span><strong>Total: {fmtMoney(detalle.total)}</strong></div>
          </div>
          <div className="modal-foot"><button type="button" className="btn btn-primary" onClick={() => setDetalle(null)}>Cerrar</button></div>
        </ModalDialog>
      )}
    </div>
  );
}
