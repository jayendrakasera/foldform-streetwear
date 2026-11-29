import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, Search, ShoppingBag, X, UserRound, ShieldCheck } from "lucide-react";
import StoryExperience from "./components/StoryExperience";
import AuthPage from "./components/AuthPage";
import CheckoutPage from "./components/CheckoutPage";
import OrdersPage from "./components/OrdersPage";
import AdminPage from "./components/AdminPage";
import { clearAuthSession, loadAuthSession, saveAuthSession, type AuthMode, type AuthSession } from "./lib/auth";
import type { CheckoutItem } from "./lib/orders";
import { defaultSizeForProduct, formatPrice, initialProducts, type Product } from "./data/products";

const apiBase = import.meta.env.VITE_API_URL ?? "http://localhost:8080";
const BAG_KEY = "foldform.shopping-bag";

function loadBag(): Record<string, number> {
  try {
    const parsed = JSON.parse(localStorage.getItem(BAG_KEY) ?? "{}") as Record<string, number>;
    const migrated: Record<string, number> = {};
    for (const [key, quantity] of Object.entries(parsed)) {
      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 10) continue;
      const [productId, existingSize] = key.split("::");
      const size = existingSize || defaultSizeForProduct(productId);
      migrated[`${productId}::${size}`] = Math.min(10, (migrated[`${productId}::${size}`] ?? 0) + quantity);
    }
    return migrated;
  } catch {
    return {};
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [bag, setBag] = useState<Record<string, number>>(loadBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [category, setCategory] = useState("All");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [route, setRoute] = useState(window.location.pathname);
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => loadAuthSession());
  const [redirectAfterAuth, setRedirectAfterAuth] = useState("/");

  const navigate = (path: string) => {
    window.history.pushState({}, "", path);
    setRoute(window.location.pathname);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBase}/api/v1/products`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then((data: Array<{ id: string; name: string; category: Product["category"]; price: number; color: string; imageUrl: string; badge?: string; variants?: Array<{ size: string; availableQuantity: number }> }>) => {
        if (data.length) setProducts(data.map(product => ({
          ...product,
          image: product.imageUrl,
          sizes: product.variants?.filter(variant => variant.availableQuantity > 0).map(variant => variant.size) ?? [],
        })));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setSelectedSizes(current => {
      const next = { ...current };
      products.forEach(product => {
        if (!next[product.id] || !product.sizes.includes(next[product.id])) {
          const preferred = defaultSizeForProduct(product.id);
          next[product.id] = product.sizes.includes(preferred) ? preferred : (product.sizes[0] ?? "");
        }
      });
      return next;
    });
  }, [products]);

  const bagItems = useMemo(() => Object.entries(bag).flatMap(([cartKey, quantity]) => {
    const [productId, size] = cartKey.split("::");
    const product = products.find(item => item.id === productId);
    return product ? [{ ...product, cartKey, size, quantity }] : [];
  }), [products, bag]);
  const count = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bagItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const visible = category === "All" ? products : products.filter(product => product.category === category);
  const checkoutItems: CheckoutItem[] = bagItems.map(item => ({
    productId: item.id,
    name: item.name,
    color: item.color,
    size: item.size,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
  }));

  const add = (id: string, size: string) => {
    if (!size) return;
    const cartKey = `${id}::${size}`;
    setBag(current => ({ ...current, [cartKey]: Math.min(10, (current[cartKey] ?? 0) + 1) }));
  };

  const change = (cartKey: string, delta: number) => {
    setBag(current => {
      const next = { ...current };
      const quantity = (next[cartKey] ?? 0) + delta;
      if (quantity <= 0) delete next[cartKey];
      else next[cartKey] = Math.min(10, quantity);
      return next;
    });
  };

  const logout = () => {
    clearAuthSession();
    setAuthSession(null);
    setBagOpen(false);
    navigate("/");
  };

  const authMode: AuthMode | undefined = route === "/signup" ? "signup" : route === "/login" ? "login" : undefined;

  const authPage = (mode: AuthMode, returnPath: string) => (
    <AuthPage
      mode={mode}
      onBack={() => navigate("/")}
      onModeChange={nextMode => navigate(nextMode === "signup" ? "/signup" : "/login")}
      onSuccess={session => {
        saveAuthSession(session);
        setAuthSession(session);
        navigate(returnPath);
      }}
    />
  );

  if (authMode) return authPage(authMode, redirectAfterAuth);

  if (route === "/admin") {
    if (!authSession) return authPage("login", "/admin");
    if (authSession.user.role !== "ADMIN") {
      return <main className="admin-access-denied"><ShieldCheck size={28}/><h1>Admin access only.</h1><p>This account does not have administrator privileges.</p><button onClick={() => navigate("/")}>RETURN TO STORE</button></main>;
    }
    return <AdminPage session={authSession} onLogout={logout} onBackToStore={() => navigate("/")}/>;
  }

  if (route === "/checkout" || route === "/orders") {
    if (!authSession) return authPage("login", route);
    if (route === "/checkout") {
      return (
        <CheckoutPage
          session={authSession}
          items={checkoutItems}
          onBack={() => navigate("/")}
          onOrderCreated={() => setBag({})}
          onViewOrders={() => navigate("/orders")}
        />
      );
    }
    return <OrdersPage session={authSession} onBack={() => navigate("/")}/>;
  }

  return (
    <div className="site-shell">
      <div className="announcement">COMPLIMENTARY SHIPPING ON ORDERS OVER ₹4,000 <span>·</span> MADE TO BE WORN ON REPEAT</div>
      <header className="site-header">
        <button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(value => !value)}><Menu size={20}/></button>
        <nav className={mobileMenu ? "main-nav nav-open" : "main-nav"}>
          <a href="#shop" onClick={() => setMobileMenu(false)}>SHOP</a>
          <a href="#story" onClick={() => setMobileMenu(false)}>OUR APPROACH</a>
          <a href="#journal" onClick={() => setMobileMenu(false)}>JOURNAL</a>
          <a href="#contact" onClick={() => setMobileMenu(false)}>CONTACT</a>
        </nav>
        <a href="/" className="wordmark wordmark-lockup" aria-label="FOLD/FORM by Jayendra home">
          <span className="wordmark-main">FOLD<span>/</span>FORM<span className="wordmark-dot">.</span></span>
          <span className="wordmark-by">BY JAYENDRA</span>
        </a>
        <div className="header-actions">
          <button className="icon-button search-button" aria-label="Go to collection" onClick={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}><Search size={19}/></button>
          {authSession ? (
            <>
              {authSession.user.role === "ADMIN" && <a className="account-button orders-nav-link" href="/admin" onClick={event => { event.preventDefault(); navigate("/admin"); }}>ADMIN</a>}
              <a className="account-button orders-nav-link" href="/orders" onClick={event => { event.preventDefault(); navigate("/orders"); }}>ORDERS</a>
              <button className="account-button" onClick={logout}><UserRound size={16}/> LOG OUT</button>
            </>
          ) : (
            <a className="account-button" href="/login" onClick={event => { event.preventDefault(); setRedirectAfterAuth("/"); navigate("/login"); }}><UserRound size={16}/> SIGN IN</a>
          )}
          <button className="bag-button" onClick={() => setBagOpen(true)} aria-label={`Shopping bag with ${count} items`}><ShoppingBag size={18}/><span>BAG ({count})</span></button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-image" role="img" aria-label="Editorial streetwear portrait">
            <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=90" alt="Minimal fashion editorial portrait"/>
            <div className="hero-image-shade"/>
          </div>
          <div className="hero-topline"><span>COLLECTION 001 — 2026</span><span>DESIGNED FOR THE IN-BETWEEN</span></div>
          <div className="hero-heading"><p>THE EVERYDAY, REIMAGINED.</p><h1>FIND YOUR<br/><em>FORM.</em></h1><a className="hero-cta" href="#shop">EXPLORE THE COLLECTION <ArrowDown size={16}/></a></div>
          <div className="hero-bottomline"><span>01 — 04 / NEW SEASON</span><span>EST. FOR EVERYDAY MOVEMENT</span></div>
        </section>
        <section className="intro-strip"><span>LESS, BUT BETTER.</span><p>Considered essentials. Intentional design. Made for wherever the day takes you.</p><span>SCROLL TO EXPLORE ↓</span></section>
        <StoryExperience/>
        <section className="collection-section" id="shop">
          <div className="section-heading"><div><p className="eyebrow">THE ROTATION</p><h2>Everyday<br/><em>uniform.</em></h2></div><a href="#shop" className="text-link">VIEW ALL PIECES <ArrowUpRight size={16}/></a></div>
          <div className="filter-row"><div className="filters">{["All", "Tops", "Bottoms", "Outerwear"].map(item => <button key={item} className={category === item ? "filter active" : "filter"} onClick={() => setCategory(item)}>{item.toUpperCase()}</button>)}</div><span>{visible.length} PIECES</span></div>
          <div className="product-grid">
            {visible.map((product, index) => (
              <article className="product-card" key={product.id}>
                <div className="product-image"><img src={product.image} alt={product.name} loading={index > 1 ? "lazy" : "eager"}/>
                  {product.badge && <span className="product-badge">{product.badge}</span>}
                  <button className="quick-add" disabled={!selectedSizes[product.id]} onClick={() => { add(product.id, selectedSizes[product.id]); setBagOpen(true); }}>QUICK ADD <span>+</span></button>
                </div>
                <div className="product-meta"><div><h3>{product.name}</h3><p>{product.color} / RELAXED FIT</p><label className="product-size-picker"><span>SIZE</span><select value={selectedSizes[product.id] ?? ""} onChange={event => setSelectedSizes(current => ({ ...current, [product.id]: event.target.value }))} disabled={product.sizes.length === 0}>{product.sizes.length ? product.sizes.map(size => <option key={size} value={size}>{size}</option>) : <option value="">SOLD OUT</option>}</select></label></div><strong>{formatPrice(product.price)}</strong></div>
              </article>
            ))}
          </div>
        </section>
        <section className="campaign-section" id="journal">
          <div className="campaign-photo"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=85" alt="Streetwear campaign styling" loading="lazy"/></div>
          <div className="campaign-copy"><p className="eyebrow">A NOTE ON GETTING DRESSED</p><h2>Wear what<br/>moves <em>you.</em></h2><p>Good clothes don't ask for attention. They earn a place in your everyday — one repeat wear at a time.</p><a href="#shop" className="text-link">READ OUR APPROACH <ArrowRight size={16}/></a><span className="campaign-index">FIELD NOTES / 001</span></div>
        </section>
        <section className="newsletter-section"><p className="eyebrow">STAY IN THE LOOP</p><h2>Good things,<br/><em>occasionally.</em></h2><p>New pieces, considered stories and first access. No noise.</p><form onSubmit={event => { event.preventDefault(); window.alert("Newsletter signup will be connected to the backend in a later phase."); }}><input aria-label="Email address" type="email" placeholder="YOUR EMAIL ADDRESS" required/><button type="submit" aria-label="Subscribe"><ArrowUpRight size={18}/></button></form></section>
        <section className="contact-cta" id="contact"><p className="eyebrow">FOR BRANDS, FOUNDERS &amp; CREATIVE TEAMS</p><h2>Looking to create a website<br/><em>like this for your brand?</em></h2><p className="contact-cta-copy">Have a brand, product or idea that deserves a better digital experience? Let's talk about building it.</p><div className="contact-actions"><a className="contact-action contact-action-primary" href="mailto:jayendrakasera05@gmail.com?subject=Website%20project%20inquiry"><span>EMAIL JAYENDRA<strong>jayendrakasera05@gmail.com</strong></span><ArrowUpRight size={18}/></a><a className="contact-action contact-action-secondary" href="https://wa.me/919407182240?text=Hi%20Jayendra%2C%20I%27m%20interested%20in%20creating%20a%20website%20for%20my%20brand." target="_blank" rel="noreferrer"><span>CHAT ON WHATSAPP<strong>+91 94071 82240</strong></span><ArrowUpRight size={18}/></a></div></section>
      </main>

      <footer className="site-footer">
        <a href="/" className="wordmark wordmark-lockup"><span className="wordmark-main">FOLD<span>/</span>FORM<span className="wordmark-dot">.</span></span><span className="wordmark-by">BY JAYENDRA</span></a>
        <p>CONSIDERED ESSENTIALS FOR EVERYDAY MOVEMENT.</p>
        <div><a href="#shop">SHOP</a><a href="#story">OUR APPROACH</a><a href="#journal">JOURNAL</a><a href="#contact">CONTACT</a></div>
        <p className="footer-contact-inline"><a href="mailto:jayendrakasera05@gmail.com">jayendrakasera05@gmail.com</a><span>·</span><a href="https://wa.me/919407182240?text=Hi%20Jayendra%2C%20I%27m%20interested%20in%20creating%20a%20website%20for%20my%20brand." target="_blank" rel="noreferrer">WHATSAPP +91 94071 82240</a></p>
        <small>© 2026 FOLD/FORM BY JAYENDRA. ALL RIGHTS RESERVED.</small>
        <small className="footer-credit">DESIGNED &amp; BUILT BY JAYENDRA KASERA · FOLD/FORM IS A CONCEPT STREETWEAR BRAND.</small>
        <small className="model-credit">“NAVY JACKET PORTRAIT” BY <a href="https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56" target="_blank" rel="noreferrer">RESTORE50 · SKETCHFAB</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> · MODEL FITTED AND SCROLL-ROTATED</small>
      </footer>

      {bagOpen && (
        <div className="drawer-backdrop" onClick={() => setBagOpen(false)}>
          <aside className="bag-drawer" onClick={event => event.stopPropagation()}>
            <div className="drawer-heading"><div><p className="eyebrow">YOUR SELECTION</p><h2>Shopping bag <span>({count})</span></h2></div><button className="icon-button" aria-label="Close bag" onClick={() => setBagOpen(false)}><X size={21}/></button></div>
            {bagItems.length === 0 ? (
              <div className="empty-bag"><p>Your bag is taking a breather.</p><button onClick={() => setBagOpen(false)}>KEEP EXPLORING</button></div>
            ) : (
              <>
                <div className="bag-list">{bagItems.map(item => (
                  <div className="bag-item" key={item.cartKey}><img src={item.image} alt={item.name}/><div><h3>{item.name}</h3><p>{formatPrice(item.price)} · {item.color} / SIZE {item.size}</p><div className="quantity-control"><button onClick={() => change(item.cartKey, -1)} aria-label="Decrease quantity">−</button><span>{item.quantity}</span><button onClick={() => change(item.cartKey, 1)} aria-label="Increase quantity" disabled={item.quantity >= 10}>+</button></div></div></div>
                ))}</div>
                <div className="bag-summary"><div><span>SUBTOTAL</span><strong>{formatPrice(subtotal)}</strong></div><p>Shipping is complimentary on orders over ₹4,000. Standard shipping is ₹99.</p>
                  <button onClick={() => {
                    setBagOpen(false);
                    if (!authSession) {
                      setRedirectAfterAuth("/checkout");
                      navigate("/login");
                    } else {
                      navigate("/checkout");
                    }
                  }}>CONTINUE TO CHECKOUT <ArrowUpRight size={16}/></button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
