// Customer portal — a storefront: coaches & players see live availability by store and order for pickup.
import { S, sb, sel, rpc, money, num, esc, act, options, table, badge, modal, fdate, docNo, today, addDays, stores, item, loc, toast, $, bomOf, spinWheel, loyaltyDots } from '../lib.js';
import { productArt } from '../art.js';

const st = { view: 'shop', cat: 'All', cart: [], store: null, date: null, q: '' };
let root;

export function mount(el) {
  root = el;
  window.__portalRefresh = () => draw();
  draw();
}

async function draw() {
  if (!st.store) st.store = stores()[0]?.id;
  if (!st.date) st.date = addDays(today(), 1);
  const me = S.profile;
  const [inv, myCust, promo] = await Promise.all([
    sel('inventory', 'item_id,location_id,qty'),
    me.customer_id ? sel('customers', '*', (q) => q.eq('id', me.customer_id)) : Promise.resolve([]),
    me.customer_id ? rpc('promo_status', { p_customer: me.customer_id }).catch(() => null) : Promise.resolve(null),
  ]);
  const oh = (i, l) => Number(inv.find((r) => r.item_id === i && r.location_id === l)?.qty || 0);
  const kitAvail = (it, l) => oh(it.id, l) + (it.auto_assemble ? Math.min(...bomOf(it.id).map((b) => Math.floor(oh(b.component_id, l) / b.qty))) : 0);
  const wh = S.refs.locations.find((l) => l.kind === 'warehouse');
  const cartCount = st.cart.reduce((a, l) => a + l.qty, 0);
  const first = (myCust[0]?.name || me.full_name || me.email || '').split(/[\s@]/)[0];

  root.innerHTML = `
  <div class="store">
    <header class="st-nav">
      <div class="st-brand"><span class="st-logo">σ</span><span><b>Six Sigma</b> Soccer Goods</span></div>
      <nav>
        <a href="javascript:void 0" data-v="shop" class="${st.view === 'shop' ? 'on' : ''}">Shop</a>
        <a href="javascript:void 0" data-v="orders" class="${st.view === 'orders' ? 'on' : ''}">My orders</a>
      </nav>
      <span class="st-hi">Hi, ${esc(first)}</span>
      <button class="st-cart-btn" id="st-cart-btn">🛒 Cart${cartCount ? `<span class="st-count">${cartCount}</span>` : ''}</button>
      <button class="st-link" id="pt-out">Sign out</button>
    </header>
    <main id="pt-body"></main>
    <footer class="st-foot">
      <span>© Six Sigma Soccer Goods · Provo, Orem &amp; Lehi, Utah · Order online, pick up in store</span>
      <a href="javascript:void 0" id="pt-staff">SSSG employee? Switch to staff account</a>
    </footer>
  </div>`;
  root.querySelectorAll('[data-v]').forEach((a) => (a.onclick = () => { st.view = a.dataset.v; draw(); }));
  $('#pt-out', root).onclick = () => sb.auth.signOut();
  $('#st-cart-btn', root).onclick = () => { st.view = 'shop'; draw().then(() => $('#st-cart', root)?.scrollIntoView({ behavior: 'smooth' })); };
  $('#pt-staff', root).onclick = () => modal({
    title: 'Switch to an employee account', okText: 'Switch',
    body: `<p class="muted">Signed up as a customer by mistake? Enter the staff code from your manager.</p>
      <label>Staff code<input name="code" autocomplete="off"></label>
      <label>Role<select name="role"><option value="manager">Manager</option><option value="staff">Employee</option></select></label>`,
    onOk: async (el) => {
      await rpc('claim_staff', { p_code: el.querySelector('[name=code]').value, p_role: el.querySelector('[name=role]').value });
      toast('Done! Loading the full ERP…'); setTimeout(() => location.reload(), 600);
    },
  });
  const body = $('#pt-body', root);

  // ---------- My orders
  if (st.view === 'orders') {
    const orders = await sel('sales_orders', '*', (q) => q.order('id', { ascending: false }));
    const lines = orders.length ? await sel('so_lines', '*', (q) => q.in('so_id', orders.map((o) => o.id))) : [];
    body.innerHTML = `<section class="st-wrap"><h2 class="st-h">My orders</h2><div class="card">${table([
      { k: 'id', label: 'Order', f: (v) => `<b>${docNo('SO', v)}</b>` },
      { k: 'ts', label: 'Placed', f: (v) => fdate(v) },
      { k: 'location_id', label: 'Pickup at', f: (v) => esc(loc(v)?.name) },
      { k: 'requested_date', label: 'Pickup date', f: (v) => fdate(v) },
      { k: 'id', label: 'Items', f: (v) => lines.filter((l) => l.so_id === v).map((l) => `${num(l.qty)}× ${esc(item(l.item_id)?.name || 'item')}`).join('<br>') },
      { k: 'id', label: 'Total', cls: 'num', f: (v) => money(lines.filter((l) => l.so_id === v).reduce((a, l) => a + l.qty * l.unit_price, 0)) },
      { k: 'status', label: 'Status', f: (v) => badge(v === 'fulfilled' ? 'ready for pickup' : v, v === 'fulfilled' ? 'green' : undefined) },
      { k: 'id', label: '', f: (v, r) => (r.status === 'placed' ? `<button class="btn sm danger" data-cancel="${v}">Cancel</button>` : '') },
    ], orders, { empty: 'No orders yet. Head to the shop to place your first pickup order.' })}</div></section>`;
    body.querySelectorAll('[data-cancel]').forEach((b) => (b.onclick = (e) => act(e.currentTarget, () => rpc('cancel_sales_order', { p_so: Number(b.dataset.cancel) }), 'Order cancelled').then(draw).catch(() => {})));
    return;
  }

  // ---------- Shop
  const sellable = S.refs.items.filter((i) => i.sellable);
  const cats = ['All', ...new Set(sellable.map((i) => i.category))];
  const q = st.q.trim().toLowerCase();
  const shown = sellable.filter((i) => (st.cat === 'All' || i.category === st.cat) && (!q || (i.name + ' ' + (i.description || '')).toLowerCase().includes(q)));
  const total = st.cart.reduce((a, l) => a + l.qty * item(l.id).price, 0);
  const promoPct = promo ? (promo.loyalty_next ? Number(promo.loyalty_pct) : promo.first && promo.spin_pct ? Number(promo.spin_pct) : 0) : 0;
  const storeName = loc(st.store)?.name || 'store';

  const promoHero = !promo ? '' : promo.can_spin
    ? `<div class="st-offer"><span>🎡</span><div><b>New here? Spin the wheel!</b><br>Win 5–20% off your first order.</div><button class="st-btn light" id="pt-spin">Spin now</button></div>`
    : promo.loyalty_next ? `<div class="st-offer"><span>⭐</span><div><b>Your next order is ${num(promo.loyalty_pct)}% off!</b><br>Thanks for being a regular.</div></div>`
    : promo.first && promo.spin_pct ? `<div class="st-offer"><span>🎉</span><div><b>You won ${num(promo.spin_pct)}% off</b><br>Applied to your first order at pickup.</div></div>`
    : `<div class="st-offer"><span>⭐</span><div><b>Rewards: ${promo.purchases} purchase${promo.purchases === 1 ? '' : 's'}</b><br>Purchase #${Math.ceil(promo.next_purchase / promo.every) * promo.every} gets ${num(promo.loyalty_pct)}% off ${loyaltyDots(promo)}</div></div>`;

  const stock = (it) => {
    const here = kitAvail(it, st.store), w = kitAvail(it, wh?.id);
    if (here > 5) return `<span class="pill ok">● In stock at ${esc(storeName)}</span>`;
    if (here > 0) return `<span class="pill low">● Only ${num(here)} left at ${esc(storeName)}</span>`;
    if (w > 0) return `<span class="pill ship">● Ships from warehouse</span>`;
    return `<span class="pill out">● Out of stock</span>`;
  };
  const where = (it) => stores().map((l) => `${esc(l.name.replace(/ Store/g, ''))} ${num(Math.max(0, kitAvail(it, l.id)))}`).join(' · ');

  body.innerHTML = `
  ${st.cat === 'All' && !q ? `<section class="st-hero">
    <div class="st-hero-text">
      <span class="st-kicker">Team gear · Custom jerseys · Bundles</span>
      <h1>Gear up for the season.</h1>
      <p>Order online and pick up at our Provo, Orem or Lehi store, often the next day. Custom team jerseys are pressed in our own print shop.</p>
    </div>${promoHero}
  </section>` : ''}
  <section class="st-wrap">
    <div class="st-bar">
      <div class="st-cats">${cats.map((c) => `<button class="${c === st.cat ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <input class="st-search" id="st-q" placeholder="Search gear…" value="${esc(st.q)}">
      <label class="st-store">📍 My store <select id="pt-store">${options(stores(), st.store)}</select></label>
    </div>
    ${st.cat !== 'All' || q ? promoHero.replace('st-offer', 'st-offer slim') : ''}
    <div class="st-layout">
      <div class="st-grid">${shown.map((i) => {
        const inCart = st.cart.find((l) => l.id === i.id);
        return `<article class="st-card">
          <div class="st-img">${productArt(i)}${i.item_type === 'kit' ? '<span class="st-tag">Bundle</span>' : ''}</div>
          <div class="st-info">
            <span class="st-cat">${esc(i.category)}</span>
            <h3>${esc(i.name)}</h3>
            <p>${esc(i.description || '')}</p>
            <div class="st-price">${money(i.price)}</div>
            ${stock(i)}
            <div class="st-where" title="Available by location">${where(i)}</div>
            <button class="st-btn ${inCart ? 'added' : ''}" data-add="${i.id}">${inCart ? `✓ In cart (${inCart.qty}) · add another` : 'Add to cart'}</button>
          </div></article>`;
      }).join('') || '<div class="empty">No products match your search.</div>'}</div>

      <aside class="st-cart" id="st-cart">
        <h3>Your cart</h3>
        ${st.cart.length ? st.cart.map((l, ix) => `<div class="st-line">
            <div class="st-thumb">${productArt(item(l.id))}</div>
            <div class="st-line-info"><b>${esc(item(l.id).name)}</b><span>${money(item(l.id).price)}</span></div>
            <input type="number" min="1" value="${l.qty}" data-q="${ix}">
            <button class="icon-btn" data-rm="${ix}" title="Remove">✕</button></div>`).join('')
          : '<div class="st-empty">Your cart is empty.<br>Add some gear to get started.</div>'}
        <label>Pick up at<select id="pt-store2">${options(stores(), st.store)}</select></label>
        <label>Pickup date<input id="pt-date" type="date" min="${today()}" value="${st.date}"></label>
        <div class="st-sum">
          <div><span>Subtotal</span><span>${money(total)}</span></div>
          ${promoPct ? `<div class="save"><span>Reward (${num(promoPct)}% off)</span><span>−${money(total * promoPct / 100)}</span></div>` : ''}
          <div class="grand"><span>Estimated total</span><span>${money(total * (1 - promoPct / 100))}</span></div>
          <small>Plus sales tax. Pay at pickup.${promoPct ? ' Reward applied at pickup.' : ''}</small>
        </div>
        <button class="st-btn big" id="pt-place" ${st.cart.length ? '' : 'disabled'}>Place pickup order</button>
        <small class="muted">Not in stock at your store? Order anyway. We'll transfer it from the warehouse.</small>
      </aside>
    </div>
  </section>`;

  body.querySelectorAll('[data-cat]').forEach((b) => (b.onclick = () => { st.cat = b.dataset.cat; draw(); }));
  const qi = $('#st-q', body);
  qi.onchange = () => { st.q = qi.value; draw(); };
  qi.onkeydown = (e) => { if (e.key === 'Enter') { st.q = qi.value; draw(); } };
  body.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => {
    const id = Number(b.dataset.add); const ex = st.cart.find((l) => l.id === id);
    if (ex) ex.qty++; else st.cart.push({ id, qty: 1 });
    toast(`${esc(item(id).name)} added to cart`);
    draw();
  }));
  body.querySelectorAll('[data-q]').forEach((i) => (i.onchange = () => { st.cart[i.dataset.q].qty = Math.max(1, Number(i.value) || 1); draw(); }));
  body.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = () => { st.cart.splice(Number(b.dataset.rm), 1); draw(); }));
  ['#pt-store', '#pt-store2'].forEach((s) => ($(s, body).onchange = (e) => { st.store = Number(e.target.value); draw(); }));
  $('#pt-date', body).onchange = (e) => (st.date = e.target.value);
  $('#pt-spin', body)?.addEventListener('click', () => spinWheel(me.customer_id, myCust[0]?.name, () => draw()));
  $('#pt-place', body).onclick = (e) => act(e.currentTarget, async () => {
    const id = await rpc('place_pickup_order', { p_location: st.store, p_requested: st.date, p_lines: st.cart.map((l) => ({ item_id: l.id, qty: l.qty })) });
    st.cart = []; st.view = 'orders';
    toast(`Order ${docNo('SO', id)} placed! We'll have it ready at ${esc(loc(st.store).name)}.`, 'ok', 6000);
    draw();
  }).catch(() => {});
}
