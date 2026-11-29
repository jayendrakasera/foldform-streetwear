import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Package } from "lucide-react";
import type { AuthSession } from "../lib/auth";
import { getMyOrders, type CreatedOrder } from "../lib/orders";
import { formatPrice } from "../data/products";

interface OrdersPageProps {
  session: AuthSession;
  onBack: () => void;
}

export default function OrdersPage({ session, onBack }: OrdersPageProps) {
  const [orders, setOrders] = useState<CreatedOrder[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMyOrders(session)
      .then(data => { if (active) setOrders(data); })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : "Unable to load orders."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [session]);

  return (
    <main className="orders-page">
      <button className="checkout-back" onClick={onBack}><ArrowLeft size={15}/> BACK TO STORE</button>
      <div className="orders-heading"><p className="eyebrow">YOUR FOLD/FORM ACCOUNT</p><h1>Order<br/><em>history.</em></h1></div>
      {busy ? <p className="orders-message">LOADING YOUR ORDERS...</p>
        : error ? <p className="checkout-error">{error}</p>
        : orders.length === 0 ? <div className="orders-empty"><Package size={28}/><h2>No orders yet.</h2><p>Your orders will appear here once you place one.</p><button className="checkout-primary" onClick={onBack}>EXPLORE THE COLLECTION <ArrowUpRight size={16}/></button></div>
        : <div className="orders-list">{orders.map(order => (
          <article className="orders-card" key={order.id}>
            <div className="orders-card-top"><div><span>ORDER NUMBER</span><strong>{order.orderNumber}</strong></div><span className="orders-status">{order.status.replaceAll("_", " ")}</span></div>
            <div className="orders-card-items">{order.items.map(item => <div key={item.productId}><span>{item.productName} · {item.size} × {item.quantity}</span><strong>{formatPrice(Number(item.lineTotal))}</strong></div>)}</div>
            <div className="orders-card-bottom"><span>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span><strong>{formatPrice(Number(order.total))}</strong></div>
            {order.status === "AWAITING_PAYMENT" && <p className="orders-pending-note">Payment has not been collected. Online payment will be enabled in a later milestone.</p>}
          </article>
        ))}</div>}
    </main>
  );
}
