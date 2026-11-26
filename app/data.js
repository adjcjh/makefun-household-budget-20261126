// Juniper Ledger demo data: one fictional household, six months of internally
// consistent figures. Every total on the site is computed from TRANSACTIONS,
// so adding or deleting a row updates the dashboard, budgets and reports.

export const HOUSEHOLD = {
  name: "The Marin Household",
  members: "Priya & Daniel Marin, kids Leo (9) and Sofia (6)",
  currency: "USD",
  currentMonth: "2026-11",
  today: "2026-11-26",
};

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#2563eb", kind: "expense" },
  { id: "groceries", label: "Groceries", color: "#16a34a", kind: "expense" },
  { id: "dining", label: "Dining out", color: "#ea580c", kind: "expense" },
  { id: "transport", label: "Transport", color: "#7c3aed", kind: "expense" },
  { id: "utilities", label: "Utilities", color: "#0891b2", kind: "expense" },
  { id: "health", label: "Health", color: "#db2777", kind: "expense" },
  { id: "kids", label: "Kids & school", color: "#ca8a04", kind: "expense" },
  { id: "fun", label: "Fun & days out", color: "#0d9488", kind: "expense" },
  { id: "subscriptions", label: "Subscriptions", color: "#64748b", kind: "expense" },
  { id: "home", label: "Home & garden", color: "#65a30d", kind: "expense" },
  { id: "salary", label: "Salary", color: "#15803d", kind: "income" },
  { id: "freelance", label: "Freelance", color: "#65a30d", kind: "income" },
  { id: "other-income", label: "Other income", color: "#84cc16", kind: "income" },
];

export const ACCOUNTS = ["Joint checking", "Savings", "Cash", "Credit card"];

// Compact transaction rows: [date, description, category, amount, account]
// Negative amounts are spending; positive amounts are income.
const ROWS = [
  // ---- June 2026 ----
  ["2026-06-01", "Priya salary — Northgate Health", "salary", 4120.0, "Joint checking"],
  ["2026-06-01", "Daniel salary — Brightline Studio", "salary", 3680.0, "Joint checking"],
  ["2026-06-01", "Mortgage payment", "housing", -1645.0, "Joint checking"],
  ["2026-06-03", "Harbor Fresh Market — weekly shop", "groceries", -186.4, "Credit card"],
  ["2026-06-05", "Electricity — City Power", "utilities", -112.35, "Joint checking"],
  ["2026-06-06", "Fuel — Route 9 station", "transport", -58.2, "Credit card"],
  ["2026-06-08", "Dinner at Saffron Table", "dining", -84.5, "Credit card"],
  ["2026-06-10", "Harbor Fresh Market — weekly shop", "groceries", -172.9, "Credit card"],
  ["2026-06-12", "Internet — FiberLink", "utilities", -69.99, "Joint checking"],
  ["2026-06-14", "Pharmacy — allergy medicine", "health", -34.75, "Credit card"],
  ["2026-06-15", "Freelance logo project", "freelance", 650.0, "Joint checking"],
  ["2026-06-17", "Harbor Fresh Market — weekly shop", "groceries", -201.15, "Credit card"],
  ["2026-06-19", "Bus passes — monthly", "transport", -90.0, "Joint checking"],
  ["2026-06-20", "Music streaming family plan", "subscriptions", -16.99, "Credit card"],
  ["2026-06-21", "Garden centre — tomato plants", "home", -47.6, "Credit card"],
  ["2026-06-24", "Harbor Fresh Market — weekly shop", "groceries", -158.3, "Credit card"],
  ["2026-06-26", "Cinema tickets — family of four", "fun", -56.0, "Credit card"],
  ["2026-06-28", "Water bill", "utilities", -48.2, "Joint checking"],
  // ---- July 2026 ----
  ["2026-07-01", "Priya salary — Northgate Health", "salary", 4120.0, "Joint checking"],
  ["2026-07-01", "Daniel salary — Brightline Studio", "salary", 3680.0, "Joint checking"],
  ["2026-07-01", "Mortgage payment", "housing", -1645.0, "Joint checking"],
  ["2026-07-02", "Harbor Fresh Market — weekly shop", "groceries", -194.6, "Credit card"],
  ["2026-07-04", "Beach day parking & snacks", "fun", -38.5, "Cash"],
  ["2026-07-06", "Electricity — City Power", "utilities", -131.8, "Joint checking"],
  ["2026-07-09", "Harbor Fresh Market — weekly shop", "groceries", -177.25, "Credit card"],
  ["2026-07-11", "Car service — annual check", "transport", -240.0, "Credit card"],
  ["2026-07-12", "Internet — FiberLink", "utilities", -69.99, "Joint checking"],
  ["2026-07-15", "Summer camp deposit — Leo", "kids", -220.0, "Joint checking"],
  ["2026-07-16", "Harbor Fresh Market — weekly shop", "groceries", -205.4, "Credit card"],
  ["2026-07-18", "Pizza night with neighbours", "dining", -62.3, "Credit card"],
  ["2026-07-20", "Music streaming family plan", "subscriptions", -16.99, "Credit card"],
  ["2026-07-22", "Freelance website refresh", "freelance", 900.0, "Joint checking"],
  ["2026-07-23", "Harbor Fresh Market — weekly shop", "groceries", -169.85, "Credit card"],
  ["2026-07-25", "Dentist — Sofia check-up", "health", -95.0, "Credit card"],
  ["2026-07-28", "Water bill", "utilities", -52.4, "Joint checking"],
  ["2026-07-30", "Fuel — Route 9 station", "transport", -64.1, "Credit card"],
  // ---- August 2026 ----
  ["2026-08-01", "Priya salary — Northgate Health", "salary", 4120.0, "Joint checking"],
  ["2026-08-01", "Daniel salary — Brightline Studio", "salary", 3680.0, "Joint checking"],
  ["2026-08-01", "Mortgage payment", "housing", -1645.0, "Joint checking"],
  ["2026-08-03", "Harbor Fresh Market — weekly shop", "groceries", -183.2, "Credit card"],
  ["2026-08-05", "Electricity — City Power", "utilities", -148.6, "Joint checking"],
  ["2026-08-07", "Weekend cabin — two nights", "fun", -320.0, "Credit card"],
  ["2026-08-10", "Harbor Fresh Market — weekly shop", "groceries", -191.45, "Credit card"],
  ["2026-08-12", "Internet — FiberLink", "utilities", -69.99, "Joint checking"],
  ["2026-08-14", "School supplies — both kids", "kids", -138.7, "Credit card"],
  ["2026-08-17", "Harbor Fresh Market — weekly shop", "groceries", -176.3, "Credit card"],
  ["2026-08-19", "Bus passes — monthly", "transport", -90.0, "Joint checking"],
  ["2026-08-20", "Music streaming family plan", "subscriptions", -16.99, "Credit card"],
  ["2026-08-21", "Dinner at Saffron Table", "dining", -92.4, "Credit card"],
  ["2026-08-24", "Harbor Fresh Market — weekly shop", "groceries", -164.9, "Credit card"],
  ["2026-08-26", "Sold old stroller", "other-income", 85.0, "Cash"],
  ["2026-08-28", "Water bill", "utilities", -55.1, "Joint checking"],
  ["2026-08-29", "New kitchen shelves", "home", -129.99, "Credit card"],
  // ---- September 2026 ----
  ["2026-09-01", "Priya salary — Northgate Health", "salary", 4185.0, "Joint checking"],
  ["2026-09-01", "Daniel salary — Brightline Studio", "salary", 3680.0, "Joint checking"],
  ["2026-09-01", "Mortgage payment", "housing", -1645.0, "Joint checking"],
  ["2026-09-02", "Harbor Fresh Market — weekly shop", "groceries", -178.55, "Credit card"],
  ["2026-09-05", "Electricity — City Power", "utilities", -119.45, "Joint checking"],
  ["2026-09-07", "After-school club — September", "kids", -120.0, "Joint checking"],
  ["2026-09-09", "Harbor Fresh Market — weekly shop", "groceries", -188.1, "Credit card"],
  ["2026-09-11", "Fuel — Route 9 station", "transport", -61.35, "Credit card"],
  ["2026-09-12", "Internet — FiberLink", "utilities", -69.99, "Joint checking"],
  ["2026-09-15", "Freelance brochure design", "freelance", 480.0, "Joint checking"],
  ["2026-09-16", "Harbor Fresh Market — weekly shop", "groceries", -171.6, "Credit card"],
  ["2026-09-18", "Physio — Daniel's shoulder", "health", -75.0, "Credit card"],
  ["2026-09-20", "Music streaming family plan", "subscriptions", -16.99, "Credit card"],
  ["2026-09-21", "Film streaming subscription", "subscriptions", -13.99, "Credit card"],
  ["2026-09-23", "Harbor Fresh Market — weekly shop", "groceries", -199.25, "Credit card"],
  ["2026-09-25", "Birthday dinner — Priya", "dining", -118.6, "Credit card"],
  ["2026-09-28", "Water bill", "utilities", -49.75, "Joint checking"],
  ["2026-09-29", "Museum family pass — annual", "fun", -95.0, "Credit card"],
  // ---- October 2026 ----
  ["2026-10-01", "Priya salary — Northgate Health", "salary", 4185.0, "Joint checking"],
  ["2026-10-01", "Daniel salary — Brightline Studio", "salary", 3725.0, "Joint checking"],
  ["2026-10-01", "Mortgage payment", "housing", -1645.0, "Joint checking"],
  ["2026-10-02", "Harbor Fresh Market — weekly shop", "groceries", -192.35, "Credit card"],
  ["2026-10-05", "Electricity — City Power", "utilities", -104.9, "Joint checking"],
  ["2026-10-07", "After-school club — October", "kids", -120.0, "Joint checking"],
  ["2026-10-09", "Harbor Fresh Market — weekly shop", "groceries", -180.7, "Credit card"],
  ["2026-10-11", "Train tickets — grandparents visit", "transport", -146.0, "Credit card"],
  ["2026-10-12", "Internet — FiberLink", "utilities", -69.99, "Joint checking"],
  ["2026-10-14", "Boiler service", "home", -160.0, "Joint checking"],
  ["2026-10-16", "Harbor Fresh Market — weekly shop", "groceries", -174.5, "Credit card"],
  ["2026-10-18", "Pumpkin patch outing", "fun", -42.0, "Cash"],
  ["2026-10-20", "Music streaming family plan", "subscriptions", -16.99, "Credit card"],
  ["2026-10-21", "Film streaming subscription", "subscriptions", -13.99, "Credit card"],
  ["2026-10-23", "Harbor Fresh Market — weekly shop", "groceries", -203.85, "Credit card"],
  ["2026-10-25", "Dinner at Saffron Table", "dining", -88.2, "Credit card"],
  ["2026-10-27", "Freelance illustration set", "freelance", 720.0, "Joint checking"],
  ["2026-10-28", "Water bill", "utilities", -47.3, "Joint checking"],
  ["2026-10-30", "Halloween costumes", "kids", -54.6, "Credit card"],
  // ---- November 2026 (current month, to the 26th) ----
  ["2026-11-01", "Priya salary — Northgate Health", "salary", 4185.0, "Joint checking"],
  ["2026-11-01", "Daniel salary — Brightline Studio", "salary", 3725.0, "Joint checking"],
  ["2026-11-01", "Mortgage payment", "housing", -1645.0, "Joint checking"],
  ["2026-11-02", "Harbor Fresh Market — weekly shop", "groceries", -189.9, "Credit card"],
  ["2026-11-04", "Electricity — City Power", "utilities", -98.65, "Joint checking"],
  ["2026-11-06", "After-school club — November", "kids", -120.0, "Joint checking"],
  ["2026-11-08", "Harbor Fresh Market — weekly shop", "groceries", -196.4, "Credit card"],
  ["2026-11-10", "Fuel — Route 9 station", "transport", -59.8, "Credit card"],
  ["2026-11-12", "Internet — FiberLink", "utilities", -69.99, "Joint checking"],
  ["2026-11-13", "Freelance menu design", "freelance", 540.0, "Joint checking"],
  ["2026-11-14", "Dinner at Saffron Table", "dining", -96.75, "Credit card"],
  ["2026-11-15", "Harbor Fresh Market — weekly shop", "groceries", -182.15, "Credit card"],
  ["2026-11-17", "Dentist — Leo filling", "health", -130.0, "Credit card"],
  ["2026-11-19", "Bus passes — monthly", "transport", -90.0, "Joint checking"],
  ["2026-11-20", "Music streaming family plan", "subscriptions", -16.99, "Credit card"],
  ["2026-11-21", "Film streaming subscription", "subscriptions", -13.99, "Credit card"],
  ["2026-11-22", "Harbor Fresh Market — weekly shop", "groceries", -211.6, "Credit card"],
  ["2026-11-23", "Ice skating — family session", "fun", -48.0, "Credit card"],
  ["2026-11-24", "Winter coats — both kids", "kids", -156.4, "Credit card"],
  ["2026-11-25", "Sold old bicycle", "other-income", 120.0, "Cash"],
];

let nextId = 1;
export function seedTransactions() {
  nextId = 1;
  return ROWS.map(([date, description, category, amount, account]) => ({
    id: nextId++,
    date,
    description,
    category,
    amount,
    account,
  }));
}
export function allocateId() {
  return nextId++;
}

// Monthly spending limits per expense category (editable on the Budgets page).
export function seedBudgets() {
  return {
    housing: 1700,
    groceries: 850,
    dining: 220,
    transport: 260,
    utilities: 320,
    health: 180,
    kids: 340,
    fun: 180,
    subscriptions: 60,
    home: 150,
  };
}

// Recurring bills for the current month. dueDay is the day of November 2026.
export function seedBills() {
  return [
    { id: "mortgage", name: "Mortgage — Harbor Bank", category: "housing", amount: 1645.0, dueDay: 1, paid: true, recurring: "Monthly" },
    { id: "electric", name: "Electricity — City Power", category: "utilities", amount: 98.65, dueDay: 4, paid: true, recurring: "Monthly" },
    { id: "club", name: "After-school club", category: "kids", amount: 120.0, dueDay: 6, paid: true, recurring: "Monthly" },
    { id: "internet", name: "Internet — FiberLink", category: "utilities", amount: 69.99, dueDay: 12, paid: true, recurring: "Monthly" },
    { id: "phone", name: "Mobile phones — two lines", category: "utilities", amount: 64.0, dueDay: 18, paid: true, recurring: "Monthly" },
    { id: "music", name: "Music streaming family plan", category: "subscriptions", amount: 16.99, dueDay: 20, paid: true, recurring: "Monthly" },
    { id: "film", name: "Film streaming", category: "subscriptions", amount: 13.99, dueDay: 21, paid: true, recurring: "Monthly" },
    { id: "water", name: "Water bill", category: "utilities", amount: 46.8, dueDay: 28, paid: false, recurring: "Monthly" },
    { id: "insurance", name: "Home insurance", category: "housing", amount: 88.5, dueDay: 29, paid: false, recurring: "Monthly" },
    { id: "gym", name: "Gym — two memberships", category: "health", amount: 58.0, dueDay: 30, paid: false, recurring: "Monthly" },
  ];
}

export function seedGoals() {
  return [
    { id: "emergency", name: "Emergency fund", target: 12000, saved: 8450, deadline: "2027-06-30", note: "Three months of essentials, kept in savings." },
    { id: "holiday", name: "Summer holiday 2027", target: 3500, saved: 1920, deadline: "2027-06-01", note: "Two weeks by the coast, trains and a cottage." },
    { id: "car", name: "Car replacement", target: 6000, saved: 2140, deadline: "2027-11-30", note: "Replacing the hatchback before it gets unreliable." },
    { id: "kids", name: "Kids' activity fund", target: 1200, saved: 1015, deadline: "2027-01-15", note: "Spring term clubs and swimming lessons." },
  ];
}

// ---------- helpers shared by every view ----------

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) ?? { id, label: id, color: "#94a3b8", kind: "expense" };
export const expenseCategories = () => CATEGORIES.filter((c) => c.kind === "expense");
export const incomeCategories = () => CATEGORIES.filter((c) => c.kind === "income");

export const monthOf = (date) => date.slice(0, 7);
export const MONTH_LABELS = {
  "2026-06": "June 2026",
  "2026-07": "July 2026",
  "2026-08": "August 2026",
  "2026-09": "September 2026",
  "2026-10": "October 2026",
  "2026-11": "November 2026",
};
export const monthLabel = (m) => MONTH_LABELS[m] ?? m;

export function monthsPresent(transactions) {
  return [...new Set(transactions.map((t) => monthOf(t.date)))].sort();
}

export function monthTotals(transactions, month) {
  let income = 0;
  let spending = 0;
  for (const t of transactions) {
    if (monthOf(t.date) !== month) continue;
    if (t.amount >= 0) income += t.amount;
    else spending += -t.amount;
  }
  return { income, spending, net: income - spending };
}

export function categorySpending(transactions, month) {
  const totals = new Map();
  for (const t of transactions) {
    if (monthOf(t.date) !== month || t.amount >= 0) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + -t.amount);
  }
  return totals;
}

export const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const moneyShort = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const signedMoney = (n) => (n < 0 ? `−${money(-n)}` : money(n));

export function prettyDate(date) {
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function toCsv(rows) {
  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return rows.map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n";
}

export function downloadCsv(filename, rows) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
