import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Check, PackageCheck, ShieldCheck } from "lucide-react";
import type { AuthSession } from "../lib/auth";
import { createOrder, type CheckoutItem, type CreatedOrder, type DeliveryAddressInput } from "../lib/orders";
import { formatPrice } from "../data/products";

interface CheckoutPageProps {
  session: AuthSession;
  items: CheckoutItem[];
  onBack: () => void;
  onOrderCreated: () => void;
  onViewOrders: () => void;
}

const emptyAddress: DeliveryAddressInput = {
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function CheckoutPage({ session, items, onBack, onOrderCreated, onViewOrders }: CheckoutPageProps) {
  const [address, setAddress] = useState(emptyAddress);
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const estimatedShipping = subtotal > 4000 ? 0 : 99;

  function update(field: keyof DeliveryAddressInput, value: string) {
    setAddress(current => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const created = await createOrder(session, items, address);
      setOrder(created);
      onOrderCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create your order.");
    } finally {
      setBusy(false);
    }
  }

  if (order) {
    return (
      <main className="checkout-page">
        <div className="checkout-confirmation">
          <span className="checkout-success-icon"><Check size={25}/></span>
          <p className="eyebrow">ORDER SAVED</p>
          <h1>Thank you,<br/><em>{session.user.fullName.split(" ")[0]}.</em></h1>
          <p className="checkout-confirm-copy">Your order details have been saved. Payment is still pending because online payment has not been connected yet.</p>
          <div className="checkout-order-card">
            <div><span>ORDER NUMBER</span><strong>{order.orderNumber}</strong></div>
            <div><span>ORDER STATUS</span><strong className="checkout-status">{order.status.replaceAll("_", " ")}</strong></div>
            <div><span>ORDER TOTAL</span><strong>{formatPrice(Number(order.total))}</strong></div>
          </div>
          <p className="checkout-payment-note"><ShieldCheck size={15}/> No payment has been collected. This is a development checkout.</p>
          <div className="checkout-confirm-actions">
            <button className="checkout-primary" onClick={onViewOrders}>VIEW MY ORDERS <ArrowUpRight size={16}/></button>
            <button className="checkout-text-button" onClick={onBack}>CONTINUE EXPLORING</button>
          </div>
        </div>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <PackageCheck size={28}/>
          <h1>Your bag is empty.</h1>
          <p>Add a few pieces before continuing to checkout.</p>
          <button className="checkout-primary" onClick={onBack}>RETURN TO STORE <ArrowUpRight size={16}/></button>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <button className="checkout-back" onClick={onBack}><ArrowLeft size={15}/> BACK TO BAG</button>
      <div className="checkout-layout">
        <section className="checkout-form-panel">
          <p className="eyebrow">FOLD/FORM BY JAYENDRA</p>
          <h1>Delivery<br/><em>details.</em></h1>
          <p className="checkout-intro">Your order will be addressed to {session.user.fullName} · {session.user.email}</p>
          <form className="delivery-form" onSubmit={submit}>
            <p className="checkout-form-heading">CONTACT</p>
            <label><span>PHONE NUMBER</span><input value={address.phone} onChange={e => update("phone", e.target.value)} type="tel" autoComplete="tel" placeholder="+91 98765 43210" minLength={8} maxLength={24} required/></label>
            <p className="checkout-form-heading">DELIVERY ADDRESS</p>
            <label><span>ADDRESS LINE 1</span><input value={address.addressLine1} onChange={e => update("addressLine1", e.target.value)} autoComplete="address-line1" placeholder="House / flat, street and area" maxLength={180} required/></label>
            <label><span>ADDRESS LINE 2 <small>OPTIONAL</small></span><input value={address.addressLine2} onChange={e => update("addressLine2", e.target.value)} autoComplete="address-line2" placeholder="Landmark or apartment (optional)" maxLength={180}/></label>
            <div className="delivery-grid">
              <label><span>CITY</span><input value={address.city} onChange={e => update("city", e.target.value)} autoComplete="address-level2" maxLength={80} required/></label>
              <label><span>STATE</span><input value={address.state} onChange={e => update("state", e.target.value)} autoComplete="address-level1" maxLength={80} required/></label>
              <label><span>POSTAL CODE</span><input value={address.postalCode} onChange={e => update("postalCode", e.target.value)} autoComplete="postal-code" maxLength={16} required/></label>
              <label><span>COUNTRY</span><input value={address.country} onChange={e => update("country", e.target.value)} autoComplete="country-name" maxLength={80} required/></label>
            </div>
            {error && <p className="checkout-error" role="alert">{error}</p>}
            <button className="checkout-primary checkout-submit" disabled={busy} type="submit">{busy ? "SAVING ORDER..." : "CREATE ORDER — PAYMENT PENDING"} <ArrowUpRight size={16}/></button>
            <p className="checkout-disclaimer">This creates an order record only. No payment will be collected until a payment gateway is integrated.</p>
          </form>
        </section>
        <aside className="checkout-summary-panel">
          <p className="eyebrow">YOUR SELECTION</p>
          <h2>Order summary <span>({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h2>
          <div className="checkout-items">
            {items.map(item => (
              <div className="checkout-item" key={item.productId}>
                <img src={item.image} alt={item.name}/>
                <div><strong>{item.name}</strong><span>{item.color} · SIZE {item.size} · QTY {item.quantity}</span><b>{formatPrice(item.price * item.quantity)}</b></div>
              </div>
            ))}
          </div>
          <div className="checkout-totals">
            <div><span>SUBTOTAL</span><strong>{formatPrice(subtotal)}</strong></div>
            <div><span>SHIPPING</span><strong>{estimatedShipping === 0 ? "COMPLIMENTARY" : formatPrice(estimatedShipping)}</strong></div>
            <div className="checkout-grand-total"><span>ESTIMATED TOTAL</span><strong>{formatPrice(subtotal + estimatedShipping)}</strong></div>
            <p>Final totals are calculated and validated by the server.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
