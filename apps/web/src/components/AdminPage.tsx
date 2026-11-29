import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, ArrowUpRight, Boxes, ClipboardList,
  LayoutDashboard, LogOut, Package, RefreshCw, ShieldCheck, ShoppingBag,
  Users, AlertTriangle, Check
} from "lucide-react";
import type { AuthSession } from "../lib/auth";
import { formatPrice } from "../data/products";
import {
  adjustAdminStock, getAdminActivity, getAdminCustomers, getAdminDashboard,
  getAdminInventory, getAdminOrders, getAdminProducts, getInventoryMovements,
  updateAdminOrderStatus, updateAdminProduct,
  type AdminActivity, type AdminCustomer, type AdminDashboard, type AdminProduct,
  type InventoryMovement, type InventoryRow
} from "../lib/admin";
import type { CreatedOrder } from "../lib/orders";

type Tab = "overview" | "orders" | "inventory" | "products" | "customers" | "activity";
const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "products", label: "Products", icon: Package },
  { id: "customers", label: "Customers", icon: Users },
  { id: "activity", label: "Activity log", icon: Activity },
];

const transitions: Record<string, string[]> = {
  AWAITING_PAYMENT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

interface AdminPageProps {
  session: AuthSession;
  onLogout: () => void;
  onBackToStore: () => void;
}

export default function AdminPage({ session, onLogout, onBackToStore }: AdminPageProps) {
  const [tab, setTab] = useState<Tab>("overview");
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [orders, setOrders] = useState<CreatedOrder[]>([]);
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [activity, setActivity] = useState<AdminActivity[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [d, o, i, c, p, a, m] = await Promise.all([
        getAdminDashboard(session), getAdminOrders(session), getAdminInventory(session),
        getAdminCustomers(session), getAdminProducts(session), getAdminActivity(session),
        getInventoryMovements(session),
      ]);
      setDashboard(d); setOrders(o); setInventory(i); setCustomers(c);
      setProducts(p); setActivity(a); setMovements(m);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load the admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => { void refresh(); }, [refresh]);

  const pendingOrders = useMemo(() => orders.filter(order => order.status === "AWAITING_PAYMENT"), [orders]);
  const lowStock = useMemo(() => inventory.filter(row => row.lowStock), [inventory]);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a href="/" className="admin-brand"><strong>FOLD/FORM<span>.</span></strong><small>ADMIN STUDIO</small></a>
        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-nav">
          {tabs.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); setNotice(""); }}>
              <Icon size={17}/><span>{item.label}</span>
              {item.id === "orders" && pendingOrders.length > 0 && <b>{pendingOrders.length}</b>}
              {item.id === "inventory" && lowStock.length > 0 && <b className="admin-nav-warning">{lowStock.length}</b>}
            </button>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user-chip"><span>{session.user.fullName.slice(0, 1).toUpperCase()}</span><div><strong>{session.user.fullName}</strong><small>Administrator</small></div></div>
          <button onClick={onBackToStore}><ShoppingBag size={16}/> View storefront</button>
          <button onClick={onLogout}><LogOut size={16}/> Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div><p>FOLD/FORM / ADMIN</p><h1>{tabs.find(item => item.id === tab)?.label}</h1></div>
          <div className="admin-top-actions"><span><ShieldCheck size={14}/> ADMIN SESSION</span><button onClick={() => void refresh()} disabled={loading}><RefreshCw size={15}/> REFRESH</button></div>
        </header>

        {error && <div className="admin-alert admin-alert-error"><AlertTriangle size={17}/>{error}</div>}
        {notice && <div className="admin-alert admin-alert-success"><Check size={17}/>{notice}</div>}
        {loading && !dashboard ? <div className="admin-loading">LOADING ADMIN WORKSPACE...</div> : (
          <>
            {tab === "overview" && dashboard && <section className="admin-content">
              <div className="admin-welcome"><div><p className="admin-kicker">STORE PULSE / TODAY</p><h2>Good to see you,<br/><em>{session.user.fullName.split(" ")[0]}.</em></h2><p>Here's what's moving across your store.</p></div><div className="admin-date">{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}</div></div>
              <div className="admin-stat-grid">
                <StatCard label="TOTAL ORDERS" value={dashboard.totalOrders} hint={`${dashboard.awaitingPayment} awaiting payment`} icon={<ShoppingBag size={18}/>}/>
                <StatCard label="TO PROCESS" value={dashboard.confirmed + dashboard.processing} hint={`${dashboard.shipped} shipped`} icon={<ClipboardList size={18}/>}/>
                <StatCard label="CUSTOMERS" value={dashboard.customers} hint="Registered accounts" icon={<Users size={18}/>}/>
                <StatCard label="LOW STOCK SKUS" value={dashboard.lowStockVariants} hint="5 units or fewer available" icon={<AlertTriangle size={18}/>} warning={dashboard.lowStockVariants > 0}/>
              </div>
              <div className="admin-overview-grid">
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><p className="admin-kicker">RECENT ACTIVITY</p><h3>Latest orders</h3></div><button onClick={() => setTab("orders")}>ALL ORDERS <ArrowUpRight size={14}/></button></div>
                  {orders.slice(0,5).map(order => <div className="admin-mini-order" key={order.id}><div><strong>{order.orderNumber}</strong><small>{order.deliveryAddress.recipientName} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</small></div><div><StatusPill status={order.status}/><b>{formatPrice(Number(order.total))}</b></div></div>)}
                  {orders.length === 0 && <EmptyState text="No orders have been placed yet."/>}
                </section>
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><p className="admin-kicker">INVENTORY WATCH</p><h3>Needs attention</h3></div><button onClick={() => setTab("inventory")}>VIEW STOCK <ArrowUpRight size={14}/></button></div>
                  {lowStock.slice(0,6).map(row => <div className="admin-low-row" key={row.variantId}><div><strong>{row.productName}</strong><small>{row.sku} · Size {row.size}</small></div><span>{row.available} LEFT</span></div>)}
                  {lowStock.length === 0 && <EmptyState text="No low-stock variants. Looking good."/>}
                </section>
              </div>
              <section className="admin-stock-strip"><div><p className="admin-kicker">INVENTORY POSITION</p><h3>{dashboard.stockAvailable} <small>available units</small></h3><p>{dashboard.stockReserved} reserved · {dashboard.stockOnHand} on hand</p></div><div className="admin-stock-progress"><span style={{width:`${dashboard.stockOnHand > 0 ? Math.min(100, dashboard.stockReserved / dashboard.stockOnHand * 100) : 0}%`}}/></div><div className="admin-stock-foot"><span>{dashboard.variants} active size SKUs</span><span>{dashboard.products} active products</span></div></section>
            </section>}

            {tab === "orders" && <section className="admin-content">
              <div className="admin-section-intro"><div><p className="admin-kicker">FULFILMENT / CUSTOMER CARE</p><h2>Orders, <em>in motion.</em></h2></div><div className="admin-filter-count">{orders.length} TOTAL ORDERS</div></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>PLACED</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
                {orders.map(order => <OrderRow key={order.id} order={order} onUpdated={async status => {
                  const next = await updateAdminOrderStatus(session, order.orderNumber, status, `Status updated to ${status} in admin panel.`);
                  setOrders(current => current.map(item => item.id === next.id ? next : item));
                  setNotice(`${order.orderNumber} updated to ${status.replaceAll("_"," ")}.`);
                  await refresh();
                }}/>)}
              </tbody></table>{orders.length === 0 && <EmptyState text="No orders yet. New orders will appear here."/>}</div>
              <p className="admin-small-note">Confirm an order only after checking the payment arrangement. Payment status is shown separately; this panel does not collect or verify payments.</p>
            </section>}

            {tab === "inventory" && <section className="admin-content">
              <div className="admin-section-intro"><div><p className="admin-kicker">STOCK CONTROL / SIZE LEVEL</p><h2>Know what’s <em>on hand.</em></h2></div><div className="admin-filter-count">{inventory.length} ACTIVE SKUS</div></div>
              <div className="admin-inventory-summary"><div><span>ON HAND</span><strong>{dashboard?.stockOnHand ?? 0}</strong></div><div><span>RESERVED</span><strong>{dashboard?.stockReserved ?? 0}</strong></div><div><span>AVAILABLE</span><strong>{dashboard?.stockAvailable ?? 0}</strong></div><div className="warning"><span>LOW STOCK</span><strong>{lowStock.length}</strong></div></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT / SKU</th><th>SIZE</th><th>ON HAND</th><th>RESERVED</th><th>AVAILABLE</th><th>STOCK UPDATE</th></tr></thead><tbody>
                {inventory.map(row => <InventoryRowEditor key={row.variantId} row={row} onSave={async (quantity,note) => {
                  const updated = await adjustAdminStock(session,row.variantId,quantity,note);
                  setInventory(current => current.map(item => item.variantId === updated.variantId ? updated : item));
                  setNotice(`${row.sku} stock updated to ${quantity}.`);
                  await refresh();
                }}/>)}
              </tbody></table></div>
              <section className="admin-panel admin-movement-panel"><div className="admin-panel-heading"><div><p className="admin-kicker">INVENTORY LEDGER</p><h3>Recent stock movements</h3></div></div>
                {movements.slice(0,12).map(item => <div className="admin-movement-row" key={item.id}><div><strong>{item.productName} / {item.size}</strong><small>{item.sku} · {item.note ?? item.movementType}</small></div><span className={item.quantityDelta < 0 ? "negative" : item.quantityDelta > 0 ? "positive" : ""}>{item.quantityDelta > 0 ? "+" : ""}{item.quantityDelta} <small>{item.movementType}</small></span></div>)}
                {movements.length === 0 && <EmptyState text="No inventory movements recorded yet."/>}
              </section>
            </section>}

            {tab === "products" && <section className="admin-content">
              <div className="admin-section-intro"><div><p className="admin-kicker">CATALOGUE / MERCHANDISING</p><h2>Product <em>edit.</em></h2></div><div className="admin-filter-count">{products.length} PRODUCTS</div></div>
              <div className="admin-products-list">{products.map(product => <ProductEditor key={product.id} product={product} onSave={async (price,active,note) => {
                await updateAdminProduct(session,product.id,price,active,note);
                setNotice(`${product.name} updated.`);
                await refresh();
              }}/>)}</div>
              <p className="admin-small-note">Product deletion is disabled to preserve order history. Deactivate products that should no longer appear in the storefront.</p>
            </section>}

            {tab === "customers" && <section className="admin-content">
              <div className="admin-section-intro"><div><p className="admin-kicker">CUSTOMER DIRECTORY</p><h2>People behind<br/><em>the orders.</em></h2></div><div className="admin-filter-count">LATEST {customers.length}</div></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>CUSTOMER</th><th>EMAIL</th><th>ROLE</th><th>JOINED</th></tr></thead><tbody>{customers.map(customer => <tr key={customer.id}><td>{customer.fullName}</td><td>{customer.email}</td><td><StatusPill status={customer.role}/></td><td>{new Date(customer.createdAt).toLocaleDateString("en-IN")}</td></tr>)}</tbody></table>{customers.length === 0 && <EmptyState text="No customer accounts yet."/>}</div>
            </section>}

            {tab === "activity" && <section className="admin-content">
              <div className="admin-section-intro"><div><p className="admin-kicker">ACCOUNTABILITY / AUDIT TRAIL</p><h2>Every change,<br/><em>accounted for.</em></h2></div><div className="admin-filter-count">LATEST {activity.length}</div></div>
              <div className="admin-activity-list">{activity.map(item => <div className="admin-activity-row" key={item.id}><span className="admin-activity-dot"/><div><strong>{item.action.replaceAll("_"," ")}</strong><p>{item.details}</p><small>{item.actor} · {item.targetType} / {item.targetId} · {new Date(item.createdAt).toLocaleString("en-IN")}</small></div></div>)}</div>
              {activity.length === 0 && <EmptyState text="Admin actions will be recorded here."/>}
            </section>}
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({label,value,hint,icon,warning=false}:{label:string;value:number;hint:string;icon:ReactNode;warning?:boolean}) {
  return <div className={warning ? "admin-stat-card warning" : "admin-stat-card"}><div><span>{label}</span>{icon}</div><strong>{value}</strong><small>{hint}</small></div>;
}

function StatusPill({status}:{status:string}) {
  return <span className={`admin-status-pill status-${status.toLowerCase()}`}>{status.replaceAll("_"," ")}</span>;
}

function EmptyState({text}:{text:string}) {
  return <div className="admin-empty">{text}</div>;
}

function OrderRow({order,onUpdated}:{order:CreatedOrder;onUpdated:(status:string)=>Promise<void>}) {
  const [next,setNext] = useState(transitions[order.status]?.[0] ?? "");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [expanded,setExpanded] = useState(false);
  const choices=transitions[order.status] ?? [];
  async function submit() {
    if(!next) return;
    setBusy(true);setError("");
    try { await onUpdated(next); }
    catch(err) { setError(err instanceof Error ? err.message : "Could not update order."); }
    finally { setBusy(false); }
  }
  const address=order.deliveryAddress;
  return <>
    <tr>
      <td><strong>{order.orderNumber}</strong><small>{order.items.reduce((sum,item)=>sum+item.quantity,0)} item(s)</small></td>
      <td>{address.recipientName}<small>{address.email}</small></td>
      <td>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
      <td><strong>{formatPrice(Number(order.total))}</strong></td>
      <td><StatusPill status={order.paymentStatus}/></td>
      <td><StatusPill status={order.status}/></td>
      <td><div className="admin-row-action">
        {choices.length>0 ? <><select value={next} onChange={e=>setNext(e.target.value)}>{choices.map(choice=><option key={choice} value={choice}>{choice.replaceAll("_"," ")}</option>)}</select><button onClick={()=>void submit()} disabled={busy}>{busy?"…":"SAVE"}</button></> : <span className="admin-muted">FINAL</span>}
        <button className="admin-details-button" onClick={()=>setExpanded(value=>!value)}>{expanded?"HIDE":"DETAILS"}</button>
        {error&&<small className="admin-inline-error">{error}</small>}
      </div></td>
    </tr>
    {expanded && <tr className="admin-order-detail-row"><td colSpan={7}>
      <div className="admin-order-detail">
        <section><p className="admin-kicker">DELIVERY DETAILS</p><strong>{address.recipientName}</strong><span>{address.phone}</span><span>{address.email}</span><p>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ""}<br/>{address.city}, {address.state} {address.postalCode}<br/>{address.country}</p></section>
        <section><p className="admin-kicker">ORDER ITEMS</p>{order.items.map((item,index)=><div className="admin-detail-item" key={`${item.productId}-${item.size}-${index}`}><div><strong>{item.productName}</strong><small>{item.color} · SIZE {item.size} · QTY {item.quantity}</small></div><b>{formatPrice(Number(item.lineTotal))}</b></div>)}<div className="admin-detail-total"><span>SUBTOTAL</span><strong>{formatPrice(Number(order.subtotal))}</strong></div><div className="admin-detail-total"><span>SHIPPING</span><strong>{Number(order.shippingFee)===0?"COMPLIMENTARY":formatPrice(Number(order.shippingFee))}</strong></div><div className="admin-detail-total grand"><span>TOTAL</span><strong>{formatPrice(Number(order.total))}</strong></div></section>
      </div>
      <p className="admin-small-note">Payment state: {order.paymentStatus}. Updating fulfilment status does not record or verify a payment.</p>
    </td></tr>}
  </>;
}

function InventoryRowEditor({row,onSave}:{row:InventoryRow;onSave:(quantity:number,note:string)=>Promise<void>}) {
  const [quantity,setQuantity]=useState(String(row.quantityOnHand));
  const [note,setNote]=useState("Stock count update");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>setQuantity(String(row.quantityOnHand)),[row.quantityOnHand]);
  async function save(){
    const target=Number(quantity);
    if(!Number.isInteger(target)||target<row.quantityReserved){setError("Must be a whole number and not below reserved stock.");return;}
    if(!note.trim()){setError("Add a reason for the stock change.");return;}
    setBusy(true);setError("");
    try{await onSave(target,note.trim());}
    catch(err){setError(err instanceof Error?err.message:"Stock update failed.");}
    finally{setBusy(false);}
  }
  return <tr className={row.lowStock?"admin-low-stock-row":""}>
    <td><strong>{row.productName}</strong><small>{row.sku} · {row.color}</small></td>
    <td>{row.size}</td>
    <td>{row.quantityOnHand}</td>
    <td>{row.quantityReserved}</td>
    <td><strong className={row.lowStock?"admin-stock-critical":""}>{row.available}</strong></td>
    <td><div className="admin-stock-editor"><input type="number" min={row.quantityReserved} value={quantity} onChange={e=>setQuantity(e.target.value)}/><input aria-label="Stock adjustment reason" value={note} onChange={e=>setNote(e.target.value)} maxLength={240}/><button onClick={()=>void save()} disabled={busy}>{busy?"…":"SAVE"}</button>{error&&<small className="admin-inline-error">{error}</small>}</div></td>
  </tr>;
}

function ProductEditor({product,onSave}:{product:AdminProduct;onSave:(price:number,active:boolean,note:string)=>Promise<void>}) {
  const [price,setPrice]=useState(String(product.price));
  const [active,setActive]=useState(product.active);
  const [note,setNote]=useState("Catalogue update");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{setPrice(String(product.price));setActive(product.active);},[product.price,product.active]);
  async function save(){
    const numeric=Number(price);
    if(!Number.isFinite(numeric)||numeric<0){setError("Enter a valid non-negative price.");return;}
    setBusy(true);setError("");
    try{await onSave(numeric,active,note.trim()||"Catalogue update");}
    catch(err){setError(err instanceof Error?err.message:"Product update failed.");}
    finally{setBusy(false);}
  }
  return <article className="admin-product-editor"><div><p className="admin-kicker">{product.category.toUpperCase()}</p><h3>{product.name}</h3><small>{product.slug} · {product.color}</small></div><label><span>PRICE (INR)</span><input type="number" min="0" step="1" value={price} onChange={e=>setPrice(e.target.value)}/></label><label className="admin-toggle"><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/><span>{active?"VISIBLE":"HIDDEN"}</span></label><label className="admin-product-note"><span>CHANGE NOTE</span><input value={note} onChange={e=>setNote(e.target.value)} maxLength={240}/></label><button onClick={()=>void save()} disabled={busy}>{busy?"SAVING":"SAVE CHANGES"}</button>{error&&<small className="admin-inline-error">{error}</small>}</article>;
}
