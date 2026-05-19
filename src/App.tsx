// @ts-nocheck
import { useState, useEffect } from "react";

const PRODUCTS = [
  { id: 1, name: "Sweet Roasted Chicken", price: 290, color: "#B85A30" },
  { id: 2, name: "Pepper Roasted Chicken", price: 290, color: "#533AB7" },
  { id: 3, name: "Hot & Spicy Roasted Chicken", price: 290, color: "#A32D2D" },
  { id: 4, name: "Original Flavor Chicken", price: 245, color: "#3B6D11" },
];

const EMPLOYEES = [
  { id: 1, name: "Maria Santos", role: "Store Manager", salary: 18000, status: "Active" },
  { id: 2, name: "Juan dela Cruz", role: "Roaster / Cook", salary: 14000, status: "Active" },
  { id: 3, name: "Ana Reyes", role: "Cashier", salary: 13000, status: "Active" },
  { id: 4, name: "Carlo Mendoza", role: "Delivery & Stock", salary: 13000, status: "Active" },
];

const INITIAL_INVENTORY = [
  { productId: 1, stock: 30, reorderLevel: 5, unit: "pc" },
  { productId: 2, stock: 25, reorderLevel: 5, unit: "pc" },
  { productId: 3, stock: 20, reorderLevel: 5, unit: "pc" },
  { productId: 4, stock: 35, reorderLevel: 8, unit: "pc" },
];

const INITIAL_TRANSACTIONS = [
  { id: 1, productId: 1, qty: 2, total: 580, date: "2025-05-17", time: "09:14", customer: "Walk-in" },
  { id: 2, productId: 4, qty: 3, total: 735, date: "2025-05-17", time: "10:30", customer: "Walk-in" },
  { id: 3, productId: 2, qty: 1, total: 290, date: "2025-05-17", time: "11:05", customer: "Walk-in" },
  { id: 4, productId: 3, qty: 2, total: 580, date: "2025-05-18", time: "08:45", customer: "Walk-in" },
  { id: 5, productId: 1, qty: 1, total: 290, date: "2025-05-18", time: "12:10", customer: "Walk-in" },
];

const COST_PER_CHICKEN = 120;
const MONTHLY_EXPENSES = { rent: 8000, utilities: 3500, packaging: 1200, misc: 800 };

const storageKey = "chooks_damilag_erp_v2";

function loadState() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

function saveState(inventory, transactions) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ inventory, transactions }));
  } catch (_) {}
}

const nav = [
  { id: "home", label: "Dashboard", icon: "🏠" },
  { id: "sales", label: "Sales & CRM", icon: "💰" },
  { id: "inventory", label: "Inventory & Supply", icon: "📦" },
  { id: "finance", label: "Finance", icon: "📊" },
  { id: "hrm", label: "HRM", icon: "👥" },
  { id: "production", label: "Production & Analytics", icon: "🔥" },
  { id: "reporting", label: "Reporting", icon: "📋" },
];

export default function App() {
  const saved = loadState();
  const [page, setPage] = useState("home");
  const [inventory, setInventory] = useState(saved?.inventory || INITIAL_INVENTORY);
  const [transactions, setTransactions] = useState(saved?.transactions || INITIAL_TRANSACTIONS);
  const [saleQty, setSaleQty] = useState(1);
  const [saleProduct, setSaleProduct] = useState(1);
  const [restockId, setRestockId] = useState(1);
  const [restockQty, setRestockQty] = useState(10);
  const [toast, setToast] = useState(null);
  const [addProductName, setAddProductName] = useState("");
  const [addProductPrice, setAddProductPrice] = useState("");
  const [customProducts, setCustomProducts] = useState([]);

  useEffect(() => { saveState(inventory, transactions); }, [inventory, transactions]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const allProducts = [...PRODUCTS, ...customProducts];

  const recordSale = () => {
    const prod = allProducts.find(p => p.id === saleProduct);
    const inv = inventory.find(i => i.productId === saleProduct);
    if (!prod) return;
    const stock = inv ? inv.stock : 0;
    if (stock < saleQty) { showToast(`Not enough stock! Only ${stock} left.`, "error"); return; }
    const now = new Date();
    const tx = {
      id: Date.now(),
      productId: saleProduct,
      qty: saleQty,
      total: prod.price * saleQty,
      date: now.toISOString().split("T")[0],
      time: now.toTimeString().slice(0, 5),
      customer: "Walk-in",
    };
    setTransactions(prev => [...prev, tx]);
    setInventory(prev => prev.map(i => i.productId === saleProduct ? { ...i, stock: i.stock - saleQty } : i));
    showToast(`Sold ${saleQty}x ${prod.name} — ₱${tx.total.toLocaleString()}`);
  };

  const restock = () => {
    const prod = allProducts.find(p => p.id === restockId);
    if (!prod) return;
    setInventory(prev => {
      const existing = prev.find(i => i.productId === restockId);
      if (existing) return prev.map(i => i.productId === restockId ? { ...i, stock: i.stock + restockQty } : i);
      return [...prev, { productId: restockId, stock: restockQty, reorderLevel: 5, unit: "pc" }];
    });
    showToast(`Restocked ${restockQty}x ${prod.name}`);
  };

  const addCustomProduct = () => {
    if (!addProductName.trim() || !addProductPrice) return;
    const newProd = { id: Date.now(), name: addProductName.trim(), price: parseFloat(addProductPrice), color: "#185FA5" };
    setCustomProducts(prev => [...prev, newProd]);
    setInventory(prev => [...prev, { productId: newProd.id, stock: 0, reorderLevel: 5, unit: "pc" }]);
    setAddProductName(""); setAddProductPrice("");
    showToast(`Added product: ${newProd.name}`);
  };

  const totalSales = transactions.reduce((s, t) => s + t.total, 0);
  const totalUnits = transactions.reduce((s, t) => s + t.qty, 0);
  const totalCOGS = totalUnits * COST_PER_CHICKEN;
  const totalExpenses = Object.values(MONTHLY_EXPENSES).reduce((a, b) => a + b, 0);
  const grossProfit = totalSales - totalCOGS;
  const netProfit = grossProfit - totalExpenses;
  const totalStock = inventory.reduce((s, i) => s + i.stock, 0);
  const lowStock = inventory.filter(i => i.stock <= i.reorderLevel);

  const todayStr = new Date().toISOString().split("T")[0];
  const todaySales = transactions.filter(t => t.date === todayStr).reduce((s, t) => s + t.total, 0);

  const productSales = allProducts.map(p => ({
    ...p,
    units: transactions.filter(t => t.productId === p.id).reduce((s, t) => s + t.qty, 0),
    revenue: transactions.filter(t => t.productId === p.id).reduce((s, t) => s + t.total, 0),
  }));

  const pageStyle = { padding: "0 0 40px" };

  const card = { background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: 12 };
  const metricCard = { background: "var(--color-background-secondary)", borderRadius: 8, padding: "0.75rem 1rem" };
  const grid4 = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, marginBottom: 16 };
  const grid2 = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12, marginBottom: 16 };
  const label = { fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 2 };
  const bigNum = { fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)", margin: 0 };
  const sectionTitle = { fontSize: 18, fontWeight: 500, margin: "0 0 12px", color: "var(--color-text-primary)" };
  const tableStyle = { width: "100%", borderCollapse: "collapse", fontSize: 13 };
  const th = { textAlign: "left", padding: "6px 8px", borderBottom: "0.5px solid var(--color-border-tertiary)", color: "var(--color-text-secondary)", fontWeight: 500 };
  const td = { padding: "6px 8px", borderBottom: "0.5px solid var(--color-border-tertiary)", color: "var(--color-text-primary)" };
  const badge = (color) => ({ display: "inline-block", fontSize: 11, padding: "2px 8px", borderRadius: 6, background: color + "22", color });
  const btn = { cursor: "pointer", padding: "7px 16px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", color: "var(--color-text-primary)", fontSize: 13, fontWeight: 500 };
  const btnPrimary = { ...btn, background: "#B85A30", color: "#fff", border: "none" };
  const select = { padding: "7px 10px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", fontSize: 13, width: "100%" };
  const input = { ...select };
  const linkBtn = (active) => ({
    cursor: "pointer", padding: "5px 10px", borderRadius: 6, border: "none",
    background: active ? "#B85A30" : "transparent",
    color: active ? "#fff" : "var(--color-text-secondary)",
    fontSize: 12, fontWeight: active ? 500 : 400,
    whiteSpace: "nowrap",
  });

  const Nav = () => (
    <div style={{ borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: 20, paddingBottom: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
      {nav.map(n => (
        <button key={n.id} style={linkBtn(page === n.id)} onClick={() => setPage(n.id)}>
          {n.icon} {n.label}
        </button>
      ))}
    </div>
  );

  const Header = ({ title, sub }) => (
    <div style={{ marginBottom: 16 }}>
      <h2 style={{ ...sectionTitle, margin: 0 }}>{title}</h2>
      {sub && <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>{sub}</p>}
    </div>
  );

  const SaleForm = ({ compact }) => (
    <div style={compact ? {} : card}>
      {!compact && <p style={{ ...label, marginBottom: 8, fontSize: 13, fontWeight: 500 }}>Record a Sale</p>}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 80px auto", gap: 8, alignItems: "end" }}>
        <div>
          <div style={label}>Product</div>
          <select style={select} value={saleProduct} onChange={e => setSaleProduct(Number(e.target.value))}>
            {allProducts.map(p => { const inv = inventory.find(i => i.productId === p.id); return <option key={p.id} value={p.id}>{p.name} — ₱{p.price} (Stock: {inv ? inv.stock : 0})</option>; })}
          </select>
        </div>
        <div>
          <div style={label}>Qty</div>
          <input type="number" min="1" style={input} value={saleQty} onChange={e => setSaleQty(Number(e.target.value))} />
        </div>
        <button style={btnPrimary} onClick={recordSale}>Sell</button>
      </div>
    </div>
  );

  const pages = {
    home: (
      <div style={pageStyle}>
        <Header title="🏠 Dashboard — Chooks to Go Damilag" sub="Purok 3, Brgy. Damilag, Manolo Fortich, Bukidnon · Single-store ERP Simulation" />
        <div style={{ ...card, background: "linear-gradient(135deg,#B85A3011,#B85A3003)", border: "0.5px solid #B85A3044" }}>
          <p style={{ fontSize: 13, color: "var(--color-text-primary)", margin: 0, lineHeight: 1.7 }}>
            <strong>Chooks to Go Damilag</strong> is a franchise-operated branch of Chooks-to-Go, serving the residents of Barangay Damilag with freshly roasted chicken daily. 
            The store offers four signature flavors — Sweet, Pepper, Hot & Spicy, and Original — crafted through Bounty Agro Ventures' proprietary rotisserie process. 
            Operating with a lean team of four, the store prioritizes quality, speed, and community service. 
            This ERP system tracks every aspect of the store's operations — from sales and inventory to payroll and profit analytics — to support informed daily decisions.
          </p>
        </div>
        <div style={grid4}>
          {[
            { label: "Total Revenue", value: `₱${totalSales.toLocaleString()}`, color: "#3B6D11" },
            { label: "Today's Sales", value: `₱${todaySales.toLocaleString()}`, color: "#185FA5" },
            { label: "Net Profit", value: `₱${netProfit.toLocaleString()}`, color: netProfit >= 0 ? "#3B6D11" : "#A32D2D" },
            { label: "Total Stock", value: `${totalStock} pcs`, color: "#B85A30" },
            { label: "Total Transactions", value: transactions.length, color: "#533AB7" },
            { label: "Total Units Sold", value: totalUnits, color: "#0F6E56" },
            { label: "Low Stock Alerts", value: lowStock.length, color: lowStock.length ? "#A32D2D" : "#3B6D11" },
            { label: "Active Employees", value: EMPLOYEES.length, color: "#185FA5" },
          ].map(k => (
            <div key={k.label} style={metricCard}>
              <div style={label}>{k.label}</div>
              <div style={{ ...bigNum, color: k.color, fontSize: 20 }}>{k.value}</div>
            </div>
          ))}
        </div>
        {lowStock.length > 0 && (
          <div style={{ ...card, border: "0.5px solid #A32D2D44", background: "#fcebeb" }}>
            <p style={{ margin: 0, color: "#A32D2D", fontSize: 13 }}>⚠️ Low stock alert: {lowStock.map(l => { const p = allProducts.find(x => x.id === l.productId); return `${p?.name || "?"} (${l.stock} left)`; }).join(", ")}</p>
          </div>
        )}
        <div style={card}>
          <p style={{ ...label, fontWeight: 500, fontSize: 13, marginBottom: 10 }}>Quick Sale</p>
          <SaleForm compact />
        </div>
        <div style={card}>
          <p style={{ ...label, fontWeight: 500, fontSize: 13, marginBottom: 8 }}>Recent Transactions</p>
          <table style={tableStyle}>
            <thead><tr>{["Date","Time","Product","Qty","Total"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {[...transactions].reverse().slice(0, 5).map(t => {
                const p = allProducts.find(x => x.id === t.productId);
                return <tr key={t.id}><td style={td}>{t.date}</td><td style={td}>{t.time}</td><td style={td}>{p?.name || "?"}</td><td style={td}>{t.qty}</td><td style={td}>₱{t.total.toLocaleString()}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "home").map(n => (
            <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>
          ))}
        </div>
      </div>
    ),

    sales: (
      <div style={pageStyle}>
        <Header title="💰 Sales & CRM" sub="Point-of-sale recording and customer transaction history" />
        <SaleForm />
        <div style={card}>
          <p style={sectionTitle}>Product Performance</p>
          {productSales.map(p => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "var(--color-text-primary)" }}>{p.name}</span>
                  <span style={{ color: "var(--color-text-secondary)" }}>{p.units} pcs · ₱{p.revenue.toLocaleString()}</span>
                </div>
                <div style={{ height: 6, background: "var(--color-background-secondary)", borderRadius: 3, marginTop: 4 }}>
                  <div style={{ height: "100%", width: `${totalUnits ? Math.round(p.units / totalUnits * 100) : 0}%`, background: p.color, borderRadius: 3 }} />
                </div>
              </div>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 30 }}>{totalUnits ? Math.round(p.units / totalUnits * 100) : 0}%</span>
            </div>
          ))}
        </div>
        <div style={card}>
          <p style={sectionTitle}>All Transactions</p>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead><tr>{["#","Date","Time","Product","Qty","Unit Price","Total","Customer"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
              <tbody>
                {[...transactions].reverse().map((t, i) => {
                  const p = allProducts.find(x => x.id === t.productId);
                  return <tr key={t.id}><td style={td}>{transactions.length - i}</td><td style={td}>{t.date}</td><td style={td}>{t.time}</td><td style={td}>{p?.name || "?"}</td><td style={td}>{t.qty}</td><td style={td}>₱{p?.price || 0}</td><td style={td}>₱{t.total.toLocaleString()}</td><td style={td}>{t.customer}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "sales").map(n => <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>)}
        </div>
      </div>
    ),

    inventory: (
      <div style={pageStyle}>
        <Header title="📦 Inventory & Supply Chain" sub="Track stock levels, restock, and manage product catalog" />
        <div style={grid2}>
          <div style={metricCard}><div style={label}>Total Stock on Hand</div><div style={bigNum}>{totalStock} pcs</div></div>
          <div style={metricCard}><div style={label}>Low Stock Alerts</div><div style={{ ...bigNum, color: lowStock.length ? "#A32D2D" : "#3B6D11" }}>{lowStock.length} product(s)</div></div>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Current Inventory</p>
          <table style={tableStyle}>
            <thead><tr>{["Product","Price","Stock","Reorder Level","Status"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {allProducts.map(p => {
                const inv = inventory.find(i => i.productId === p.id) || { stock: 0, reorderLevel: 5 };
                const isLow = inv.stock <= inv.reorderLevel;
                return (
                  <tr key={p.id}>
                    <td style={td}><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: p.color, marginRight: 6 }} />{p.name}</td>
                    <td style={td}>₱{p.price}</td>
                    <td style={{ ...td, fontWeight: 500, color: isLow ? "#A32D2D" : "var(--color-text-primary)" }}>{inv.stock}</td>
                    <td style={td}>{inv.reorderLevel}</td>
                    <td style={td}><span style={badge(isLow ? "#A32D2D" : "#3B6D11")}>{isLow ? "Low Stock" : "OK"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Restock Products</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px auto", gap: 8, alignItems: "end" }}>
            <div>
              <div style={label}>Product</div>
              <select style={select} value={restockId} onChange={e => setRestockId(Number(e.target.value))}>
                {allProducts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <div style={label}>Add Qty</div>
              <input type="number" min="1" style={input} value={restockQty} onChange={e => setRestockQty(Number(e.target.value))} />
            </div>
            <button style={btnPrimary} onClick={restock}>Restock</button>
          </div>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Add New Product</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px auto", gap: 8, alignItems: "end" }}>
            <div>
              <div style={label}>Product Name</div>
              <input style={input} value={addProductName} onChange={e => setAddProductName(e.target.value)} placeholder="e.g. Garlic Chicken" />
            </div>
            <div>
              <div style={label}>Price (₱)</div>
              <input type="number" min="1" style={input} value={addProductPrice} onChange={e => setAddProductPrice(e.target.value)} placeholder="0" />
            </div>
            <button style={btnPrimary} onClick={addCustomProduct}>Add</button>
          </div>
          {customProducts.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <p style={{ ...label, marginBottom: 6 }}>Custom products added this session:</p>
              {customProducts.map(p => <div key={p.id} style={{ fontSize: 13, padding: "4px 0", color: "var(--color-text-secondary)" }}>• {p.name} — ₱{p.price}</div>)}
            </div>
          )}
        </div>
        <div style={card}>
          <p style={sectionTitle}>Supply Chain Flow</p>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12, color: "var(--color-text-secondary)" }}>
            {["Bounty Agro Ventures (Supplier)", "→", "Delivery to Damilag Store", "→", "In-store Inventory", "→", "Roasting & Production", "→", "Customer Sale", "→", "Finance Update"].map((s, i) => (
              <span key={i} style={{ color: s === "→" ? "var(--color-text-secondary)" : "#B85A30", fontWeight: s === "→" ? 400 : 500 }}>{s}</span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "inventory").map(n => <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>)}
        </div>
      </div>
    ),

    finance: (
      <div style={pageStyle}>
        <Header title="📊 Finance Module" sub="Revenue, costs, expenses, and profit analysis" />
        <div style={grid4}>
          {[
            { label: "Gross Revenue", value: `₱${totalSales.toLocaleString()}`, color: "#3B6D11" },
            { label: "Cost of Goods Sold", value: `₱${totalCOGS.toLocaleString()}`, color: "#B85A30" },
            { label: "Gross Profit", value: `₱${grossProfit.toLocaleString()}`, color: "#185FA5" },
            { label: "Operating Expenses", value: `₱${totalExpenses.toLocaleString()}`, color: "#533AB7" },
            { label: "Net Profit", value: `₱${netProfit.toLocaleString()}`, color: netProfit >= 0 ? "#3B6D11" : "#A32D2D" },
            { label: "Gross Margin", value: `${totalSales ? Math.round(grossProfit / totalSales * 100) : 0}%`, color: "#0F6E56" },
            { label: "Net Margin", value: `${totalSales ? Math.round(netProfit / totalSales * 100) : 0}%`, color: "#533AB7" },
            { label: "Units Sold", value: totalUnits, color: "#B85A30" },
          ].map(k => (
            <div key={k.label} style={metricCard}>
              <div style={label}>{k.label}</div>
              <div style={{ ...bigNum, color: k.color, fontSize: 18 }}>{k.value}</div>
            </div>
          ))}
        </div>
        <div style={card}>
          <p style={sectionTitle}>Revenue by Product</p>
          <table style={tableStyle}>
            <thead><tr>{["Product","Price","Units Sold","Revenue","Cost","Contribution"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {productSales.map(p => {
                const cost = p.units * COST_PER_CHICKEN;
                const contrib = p.revenue - cost;
                return (
                  <tr key={p.id}>
                    <td style={td}>{p.name}</td>
                    <td style={td}>₱{p.price}</td>
                    <td style={td}>{p.units}</td>
                    <td style={td}>₱{p.revenue.toLocaleString()}</td>
                    <td style={td}>₱{cost.toLocaleString()}</td>
                    <td style={{ ...td, color: contrib >= 0 ? "#3B6D11" : "#A32D2D", fontWeight: 500 }}>₱{contrib.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Operating Expenses (Monthly Fixed)</p>
          <table style={tableStyle}>
            <thead><tr>{["Expense Item","Amount"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {Object.entries(MONTHLY_EXPENSES).map(([k, v]) => (
                <tr key={k}><td style={td}>{k.charAt(0).toUpperCase() + k.slice(1)}</td><td style={td}>₱{v.toLocaleString()}</td></tr>
              ))}
              <tr><td style={{ ...td, fontWeight: 500 }}>Total</td><td style={{ ...td, fontWeight: 500 }}>₱{totalExpenses.toLocaleString()}</td></tr>
            </tbody>
          </table>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Profit & Loss Summary</p>
          {[
            { label: "Gross Revenue", value: totalSales, indent: 0 },
            { label: "Less: COGS (₱120/pc × " + totalUnits + " pcs)", value: -totalCOGS, indent: 1 },
            { label: "= Gross Profit", value: grossProfit, indent: 0, bold: true },
            { label: "Less: Operating Expenses", value: -totalExpenses, indent: 1 },
            { label: "= Net Profit", value: netProfit, indent: 0, bold: true, highlight: true },
          ].map((row, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", paddingLeft: row.indent * 16, fontWeight: row.bold ? 500 : 400, background: row.highlight ? (netProfit >= 0 ? "#eaf3de" : "#fcebeb") : "transparent", borderRadius: row.highlight ? 6 : 0, paddingRight: row.highlight ? 8 : 0 }}>
              <span style={{ fontSize: 13, color: "var(--color-text-primary)" }}>{row.label}</span>
              <span style={{ fontSize: 13, color: row.value < 0 ? "#A32D2D" : row.highlight ? (netProfit >= 0 ? "#3B6D11" : "#A32D2D") : "var(--color-text-primary)" }}>₱{Math.abs(row.value).toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "finance").map(n => <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>)}
        </div>
      </div>
    ),

    hrm: (
      <div style={pageStyle}>
        <Header title="👥 Human Resource Management" sub="Employee records, roles, and payroll for Damilag branch" />
        <div style={grid2}>
          <div style={metricCard}><div style={label}>Total Employees</div><div style={bigNum}>{EMPLOYEES.length}</div></div>
          <div style={metricCard}><div style={label}>Monthly Payroll</div><div style={bigNum}>₱{EMPLOYEES.reduce((s, e) => s + e.salary, 0).toLocaleString()}</div></div>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Employee Directory</p>
          <table style={tableStyle}>
            <thead><tr>{["#","Name","Position","Monthly Salary","Status","Contribution"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {EMPLOYEES.map((e, i) => (
                <tr key={e.id}>
                  <td style={td}>{i + 1}</td>
                  <td style={td}><strong style={{ fontWeight: 500 }}>{e.name}</strong></td>
                  <td style={td}>{e.role}</td>
                  <td style={td}>₱{e.salary.toLocaleString()}</td>
                  <td style={td}><span style={badge("#3B6D11")}>{e.status}</span></td>
                  <td style={td}>{e.role === "Store Manager" ? "Operations, scheduling, reports" : e.role === "Roaster / Cook" ? "Roasting chickens, quality" : e.role === "Cashier" ? "Sales transactions, CRM" : "Restocking, deliveries"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Payroll Summary</p>
          <table style={tableStyle}>
            <thead><tr>{["Employee","Basic Salary","SSS (4.5%)","PhilHealth (2%)","Pag-IBIG","Net Pay"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {EMPLOYEES.map(e => {
                const sss = Math.round(e.salary * 0.045);
                const phic = Math.round(e.salary * 0.02);
                const pagibig = 200;
                const net = e.salary - sss - phic - pagibig;
                return (
                  <tr key={e.id}>
                    <td style={td}>{e.name}</td>
                    <td style={td}>₱{e.salary.toLocaleString()}</td>
                    <td style={td}>₱{sss.toLocaleString()}</td>
                    <td style={td}>₱{phic.toLocaleString()}</td>
                    <td style={td}>₱{pagibig.toLocaleString()}</td>
                    <td style={{ ...td, fontWeight: 500, color: "#3B6D11" }}>₱{net.toLocaleString()}</td>
                  </tr>
                );
              })}
              <tr>
                <td style={{ ...td, fontWeight: 500 }}>Total</td>
                {[0.045, 0.02].map((r, i) => <td key={i} style={{ ...td, fontWeight: 500 }}>₱{Math.round(EMPLOYEES.reduce((s, e) => s + e.salary * r, 0)).toLocaleString()}</td>)}
                <td style={{ ...td, fontWeight: 500 }}>₱{(EMPLOYEES.length * 200).toLocaleString()}</td>
                <td style={{ ...td, fontWeight: 500, color: "#3B6D11" }}>₱{EMPLOYEES.reduce((s, e) => { const sss = Math.round(e.salary * 0.045); const phic = Math.round(e.salary * 0.02); return s + e.salary - sss - phic - 200; }, 0).toLocaleString()}</td>
                <td style={td}></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Shift Schedule (Weekly)</p>
          <table style={tableStyle}>
            <thead><tr><th style={th}>Employee</th>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => <th key={d} style={{ ...th, textAlign: "center" }}>{d}</th>)}</tr></thead>
            <tbody>
              {EMPLOYEES.map(e => (
                <tr key={e.id}>
                  <td style={td}>{e.name}</td>
                  {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
                    <td key={d} style={{ ...td, textAlign: "center" }}>
                      <span style={badge(d === "Sun" && e.id !== 1 ? "#888" : "#3B6D11")}>{d === "Sun" && e.id !== 1 ? "OFF" : "6A-2P"}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "hrm").map(n => <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>)}
        </div>
      </div>
    ),

    production: (
      <div style={pageStyle}>
        <Header title="🔥 Production & Business Analytics" sub="Daily roasting operations, capacity, and performance insights" />
        <div style={grid4}>
          {[
            { label: "Total Chickens Roasted", value: totalUnits, color: "#B85A30" },
            { label: "Avg. Selling Price", value: `₱${totalUnits ? Math.round(totalSales / totalUnits) : 0}`, color: "#185FA5" },
            { label: "Cost per Chicken", value: `₱${COST_PER_CHICKEN}`, color: "#533AB7" },
            { label: "Avg. Daily Output", value: `${Math.round(totalUnits / 3)} pcs`, color: "#0F6E56" },
          ].map(k => (
            <div key={k.label} style={metricCard}>
              <div style={label}>{k.label}</div>
              <div style={{ ...bigNum, color: k.color, fontSize: 18 }}>{k.value}</div>
            </div>
          ))}
        </div>
        <div style={card}>
          <p style={sectionTitle}>Roasting Process Flow</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(100px,1fr))", gap: 8 }}>
            {[
              { step: "1", label: "Raw Chicken Received", icon: "🐔" },
              { step: "2", label: "Marinating (2hrs)", icon: "🧂" },
              { step: "3", label: "Rotisserie Roasting (45min)", icon: "🔥" },
              { step: "4", label: "Quality Check", icon: "✅" },
              { step: "5", label: "Packaging & Display", icon: "📦" },
              { step: "6", label: "Point of Sale", icon: "💰" },
            ].map(s => (
              <div key={s.step} style={{ ...metricCard, textAlign: "center", padding: "10px 8px" }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <div style={{ fontSize: 10, color: "var(--color-text-secondary)", marginTop: 4, lineHeight: 1.3 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Production by Flavor</p>
          {productSales.map(p => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 180 }}>{p.name}</span>
              <div style={{ flex: 1, height: 18, background: "var(--color-background-secondary)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${totalUnits ? Math.round(p.units / totalUnits * 100) : 0}%`, background: p.color, borderRadius: 4, display: "flex", alignItems: "center", paddingLeft: 6 }}>
                  <span style={{ fontSize: 10, color: "#fff", fontWeight: 500 }}>{p.units} pcs</span>
                </div>
              </div>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 35 }}>{totalUnits ? Math.round(p.units / totalUnits * 100) : 0}%</span>
            </div>
          ))}
        </div>
        <div style={card}>
          <p style={sectionTitle}>Business Analytics</p>
          <div style={grid2}>
            <div>
              <p style={{ ...label, fontWeight: 500, marginBottom: 6 }}>Revenue Trend (last 3 days)</p>
              {(() => {
                const days = [...new Set(transactions.map(t => t.date))].sort().slice(-3);
                const max = Math.max(...days.map(d => transactions.filter(t => t.date === d).reduce((s, t) => s + t.total, 0)));
                return days.map(d => {
                  const rev = transactions.filter(t => t.date === d).reduce((s, t) => s + t.total, 0);
                  return (
                    <div key={d} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontSize: 11, color: "var(--color-text-secondary)", minWidth: 80 }}>{d}</span>
                      <div style={{ flex: 1, height: 14, background: "var(--color-background-secondary)", borderRadius: 3 }}>
                        <div style={{ height: "100%", width: `${max ? Math.round(rev / max * 100) : 0}%`, background: "#B85A30", borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 500, minWidth: 60 }}>₱{rev.toLocaleString()}</span>
                    </div>
                  );
                });
              })()}
            </div>
            <div>
              <p style={{ ...label, fontWeight: 500, marginBottom: 6 }}>Key Business Metrics</p>
              {[
                { label: "Break-even sales needed", value: `₱${totalExpenses.toLocaleString()}` },
                { label: "Avg. revenue per transaction", value: `₱${transactions.length ? Math.round(totalSales / transactions.length) : 0}` },
                { label: "Profit per chicken sold", value: `₱${totalUnits ? Math.round(netProfit / totalUnits) : 0}` },
                { label: "ROI estimate", value: `${totalExpenses ? Math.round(netProfit / totalExpenses * 100) : 0}%` },
              ].map(m => (
                <div key={m.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "4px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <span style={{ color: "var(--color-text-secondary)" }}>{m.label}</span>
                  <span style={{ fontWeight: 500 }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "production").map(n => <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>)}
        </div>
      </div>
    ),

    reporting: (
      <div style={pageStyle}>
        <Header title="📋 Reporting Module" sub="Integrated cross-module business reports for Damilag Branch" />
        <div style={{ ...card, background: "#eaf3de", border: "0.5px solid #639922" }}>
          <p style={{ margin: 0, fontSize: 13, color: "#3B6D11" }}>📌 All data in this report is live — it updates whenever a sale is recorded or inventory is changed across any module.</p>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Executive Summary Report</p>
          <table style={tableStyle}>
            <tbody>
              {[
                ["Branch", "Chooks to Go — Brgy. Damilag, Manolo Fortich, Bukidnon"],
                ["Report Generated", new Date().toLocaleString("en-PH")],
                ["Total Revenue", `₱${totalSales.toLocaleString()}`],
                ["Cost of Goods Sold", `₱${totalCOGS.toLocaleString()}`],
                ["Gross Profit", `₱${grossProfit.toLocaleString()} (${totalSales ? Math.round(grossProfit / totalSales * 100) : 0}% margin)`],
                ["Operating Expenses", `₱${totalExpenses.toLocaleString()}`],
                ["Net Profit / Loss", `₱${netProfit.toLocaleString()} (${netProfit >= 0 ? "PROFITABLE" : "LOSS"})`],
                ["Total Transactions", transactions.length],
                ["Total Units Sold", `${totalUnits} chickens`],
                ["Best-Selling Product", [...productSales].sort((a, b) => b.units - a.units)[0]?.name || "—"],
                ["Current Stock Level", `${totalStock} pcs total`],
                ["Low Stock Alerts", lowStock.length ? lowStock.map(l => allProducts.find(p => p.id === l.productId)?.name).join(", ") : "None"],
                ["Active Employees", EMPLOYEES.length],
                ["Monthly Payroll Cost", `₱${EMPLOYEES.reduce((s, e) => s + e.salary, 0).toLocaleString()}`],
              ].map(([k, v]) => (
                <tr key={k}><td style={{ ...td, color: "var(--color-text-secondary)", width: "40%", fontWeight: 500 }}>{k}</td><td style={td}>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Module Integration Map</p>
          <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 2 }}>
            {[
              { from: "Sales & CRM", to: "Inventory", desc: "Each sale automatically deducts stock" },
              { from: "Inventory", to: "Production", desc: "Stock levels drive roasting decisions" },
              { from: "Production", to: "Finance", desc: "COGS computed from units roasted" },
              { from: "Finance", to: "Analytics", desc: "Revenue & profit flow into metrics" },
              { from: "HRM", to: "Finance", desc: "Payroll is a fixed operating expense" },
              { from: "Reporting", to: "All Modules", desc: "Aggregates live data from all modules" },
            ].map(r => (
              <div key={r.from + r.to} style={{ display: "flex", gap: 8, alignItems: "baseline", marginBottom: 4 }}>
                <span style={{ color: "#B85A30", fontWeight: 500, minWidth: 120 }}>{r.from}</span>
                <span>→</span>
                <span style={{ color: "#185FA5", fontWeight: 500, minWidth: 100 }}>{r.to}</span>
                <span style={{ color: "var(--color-text-secondary)" }}>— {r.desc}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={card}>
          <p style={sectionTitle}>Transaction Log (Full)</p>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead><tr>{["#","Date","Product","Qty","Revenue","Profit Contribution"].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
              <tbody>
                {[...transactions].reverse().map((t, i) => {
                  const p = allProducts.find(x => x.id === t.productId);
                  const profit = t.total - t.qty * COST_PER_CHICKEN;
                  return <tr key={t.id}><td style={td}>{i + 1}</td><td style={td}>{t.date}</td><td style={td}>{p?.name || "?"}</td><td style={td}>{t.qty}</td><td style={td}>₱{t.total.toLocaleString()}</td><td style={{ ...td, color: profit >= 0 ? "#3B6D11" : "#A32D2D" }}>₱{profit.toLocaleString()}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {nav.filter(n => n.id !== "reporting").map(n => <button key={n.id} style={btn} onClick={() => setPage(n.id)}>{n.icon} {n.label}</button>)}
        </div>
      </div>
    ),
  };

  return (
    <div style={{ fontFamily: "var(--font-sans)", maxWidth: 720, margin: "0 auto", padding: "16px 12px" }}>
      <h2 className="sr-only">Chooks to Go Damilag Branch ERP System</h2>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: "#B85A30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🍗</div>
        <div>
          <div style={{ fontWeight: 500, fontSize: 15, color: "var(--color-text-primary)" }}>Chooks to Go — Damilag Branch ERP</div>
          <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>Brgy. Damilag, Manolo Fortich, Bukidnon</div>
        </div>
      </div>
      <Nav />
      {toast && (
        <div style={{ position: "sticky", top: 8, zIndex: 10, marginBottom: 12, padding: "10px 14px", borderRadius: 8, background: toast.type === "error" ? "#fcebeb" : "#eaf3de", border: `0.5px solid ${toast.type === "error" ? "#A32D2D" : "#639922"}`, color: toast.type === "error" ? "#A32D2D" : "#3B6D11", fontSize: 13, fontWeight: 500 }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}
      {pages[page]}
    </div>
  );
}