"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Package, Pencil, Plus, RefreshCw, Save, Search, Trash2 } from "lucide-react";
import type { Perfil, Producto, ToastMsg } from "@/lib/types";
import { deleteProducto, listProductos, saveProducto, type ProductoInput } from "@/lib/data";
import { errMsg, fmtMoney } from "@/lib/utils";
import { ModalDialog } from "../ModalDialog";
import { ConfirmDialog } from "../ConfirmDialog";

type Props = { perfil: Perfil; onToast: (msg: string, type?: ToastMsg["type"]) => void };

function ProductoModal({ producto, onClose, onSaved }: { producto: Producto | null; onClose: () => void; onSaved: () => void }) {
  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [categoria, setCategoria] = useState(producto?.categoria ?? "General");
  const [sku, setSku] = useState(producto?.sku ?? "");
  const [precio, setPrecio] = useState(String(producto?.precio_venta ?? ""));
  const [costo, setCosto] = useState(String(producto?.costo ?? "0"));
  const [stock, setStock] = useState(String(producto?.stock ?? "0"));
  const [stockMin, setStockMin] = useState(String(producto?.stock_minimo ?? "0"));
  const [proveedor, setProveedor] = useState(producto?.proveedor ?? "");
  const [activo, setActivo] = useState(producto?.activo ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const p = Number(precio), c = Number(costo), s = Number(stock), sm = Number(stockMin);
    if (!nombre.trim()) return setError("El nombre es obligatorio.");
    if (!Number.isFinite(p) || p < 0) return setError("El precio de venta debe ser mayor o igual a 0.");
    if (!Number.isFinite(c) || c < 0) return setError("El costo debe ser mayor o igual a 0.");
    if (!Number.isInteger(s) || s < 0) return setError("El stock debe ser un entero mayor o igual a 0.");
    if (!Number.isInteger(sm) || sm < 0) return setError("El stock mínimo debe ser un entero mayor o igual a 0.");
    const input: ProductoInput = { nombre: nombre.trim(), categoria: categoria.trim() || "General", sku: sku.trim(), precio_venta: p, costo: c, stock: s, stock_minimo: sm, proveedor: proveedor.trim(), activo };
    setSaving(true);
    try {
      await saveProducto(producto?.id ?? null, input);
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog title={producto ? "Editar producto" : "Nuevo producto"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="modal-body">
          {error && <div className="auth-error" role="alert"><AlertTriangle /><span>{error}</span></div>}
          <div className="field-row">
            <div className="field"><label htmlFor="prod-nombre">Nombre</label><input id="prod-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required disabled={saving} /></div>
            <div className="field"><label htmlFor="prod-cat">Categoría</label><input id="prod-cat" value={categoria} onChange={(e) => setCategoria(e.target.value)} disabled={saving} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="prod-precio">Precio de venta (COP)</label><input id="prod-precio" type="number" min="0" step="100" value={precio} onChange={(e) => setPrecio(e.target.value)} required disabled={saving} /></div>
            <div className="field"><label htmlFor="prod-costo">Costo (COP)</label><input id="prod-costo" type="number" min="0" step="100" value={costo} onChange={(e) => setCosto(e.target.value)} disabled={saving} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="prod-stock">Stock</label><input id="prod-stock" type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} disabled={saving} /></div>
            <div className="field"><label htmlFor="prod-min">Stock mínimo</label><input id="prod-min" type="number" min="0" step="1" value={stockMin} onChange={(e) => setStockMin(e.target.value)} disabled={saving} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="prod-sku">SKU</label><input id="prod-sku" value={sku} onChange={(e) => setSku(e.target.value)} disabled={saving} /></div>
            <div className="field"><label htmlFor="prod-prov">Proveedor</label><input id="prod-prov" value={proveedor} onChange={(e) => setProveedor(e.target.value)} disabled={saving} /></div>
          </div>
          <label className="check-row" htmlFor="prod-activo"><input id="prod-activo" type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} disabled={saving} /><span>Producto activo</span></label>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}><Save /> {saving ? "Guardando..." : "Guardar"}</button>
        </div>
      </form>
    </ModalDialog>
  );
}

export function InventarioView({ perfil, onToast }: Props) {
  const [items, setItems] = useState<Producto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Producto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Producto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const isAdmin = perfil.rol === "admin";

  const load = async () => {
    setLoading(true);
    setError(null);
    try { setItems(await listProductos()); } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? items.filter((p) => [p.nombre, p.categoria, p.sku, p.proveedor].join(" ").toLowerCase().includes(q)) : items;
  }, [items, search]);

  const lowStock = items.filter((p) => p.activo && p.stock <= p.stock_minimo);
  const valorInventario = items.reduce((s, p) => s + Number(p.costo) * Number(p.stock), 0);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await deleteProducto(deleteTarget.id); onToast("Producto eliminado", "success"); setDeleteTarget(null); await load(); }
    catch (e) { onToast(errMsg(e), "error"); } finally { setDeleting(false); }
  };

  return (
    <div className="view">
      <div className="view-actions">
        <div className="view-actions-group">
          <div className="search-box"><Search aria-hidden /><input className="search-input" aria-label="Buscar productos" placeholder="Buscar producto, SKU, categoría..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}><RefreshCw /> Actualizar</button>
        </div>
        {isAdmin && <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus /> Nuevo producto</button>}
      </div>

      {error && <div className="alert-banner" role="alert"><AlertTriangle /><span>No se pudo cargar el inventario: {error}</span></div>}
      {lowStock.length > 0 && (
        <div className="alert-banner" role="alert"><AlertTriangle /><span><strong>Stock bajo:</strong> {lowStock.map((p) => `${p.nombre} (${p.stock}/${p.stock_minimo})`).join(", ")}</span></div>
      )}

      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">Productos</span><span className="stat-value stat-accent">{items.length}</span></div>
        <div className="stat-card"><span className="stat-label">Activos</span><span className="stat-value stat-success">{items.filter((p) => p.activo).length}</span></div>
        <div className="stat-card"><span className="stat-label">Stock bajo</span><span className={"stat-value " + (lowStock.length ? "stat-warning" : "stat-success")}>{lowStock.length}</span></div>
        <div className="stat-card"><span className="stat-label">Valor inventario</span><span className="stat-value">{fmtMoney(valorInventario)}</span></div>
      </div>

      <div className="card">
        <div className="card-head"><h2 className="section-title"><Package className="inline-icon" /> {filtered.length} producto(s)</h2></div>
        {loading ? <div className="empty">Cargando inventario...</div> : filtered.length === 0 ? (
          <div className="empty"><Package /><p>{items.length === 0 ? "No hay productos registrados." : "No hay resultados para la búsqueda."}</p></div>
        ) : (
          <div className="table-wrap" role="region" aria-label="Lista de productos" tabIndex={0}>
            <table className="data">
              <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Costo</th><th>Stock</th><th>Estado</th>{isAdmin && <th><span className="sr-only">Acciones</span></th>}</tr></thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td><div className="cell-main">{p.nombre}</div><div className="cell-sub">{p.sku || p.proveedor || "—"}</div></td>
                    <td>{p.categoria}</td>
                    <td>{fmtMoney(p.precio_venta)}</td>
                    <td>{fmtMoney(p.costo)}</td>
                    <td><span className="cell-main">{p.stock}</span> <span className="cell-sub">/ mín. {p.stock_minimo}</span></td>
                    <td><span className={"badge " + (!p.activo ? "badge-muted" : p.stock <= p.stock_minimo ? "badge-warning" : "badge-success")}>{!p.activo ? "Inactivo" : p.stock <= p.stock_minimo ? "Stock bajo" : "Disponible"}</span></td>
                    {isAdmin && (
                      <td><div className="row-actions">
                        <button type="button" className="icon-btn" aria-label={`Editar ${p.nombre}`} onClick={() => { setEditing(p); setModalOpen(true); }}><Pencil /></button>
                        <button type="button" className="icon-btn" aria-label={`Eliminar ${p.nombre}`} onClick={() => setDeleteTarget(p)}><Trash2 /></button>
                      </div></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && <ProductoModal producto={editing} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); onToast(editing ? "Producto actualizado" : "Producto creado", "success"); void load(); }} />}
      {deleteTarget && <ConfirmDialog title="Eliminar producto" message={`¿Eliminar "${deleteTarget.nombre}"? Las ventas históricas conservarán el nombre del producto.`} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />}
    </div>
  );
}
