// Page views for Juniper Ledger. Each view builds real DOM from the shared
// state and wires its controls; every edit calls rerender() so totals on
// every page stay in step with the underlying transactions.

import {
  ACCOUNTS,
  CATEGORIES,
  HOUSEHOLD,
  allocateId,
  categoryById,
  categorySpending,
  downloadCsv,
  expenseCategories,
  incomeCategories,
  money,
  moneyShort,
  monthLabel,
  monthOf,
  monthTotals,
  monthsPresent,
  prettyDate,
  signedMoney,
} from "./data.js";
import { donutChart, groupedBars, hBars, lineChart, progressRing } from "./charts.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

function card(title, sub) {
  const section = el("section", "card");
  const head = el("div", "card-head");
  head.appendChild(el("h2", "", esc(title)));
  if (sub) head.appendChild(el("p", "card-sub", esc(sub)));
  section.appendChild(head);
  return section;
}

function kpi(label, value, note, tone = "") {
  const box = el("div", `kpi ${tone}`);
  box.appendChild(el("span", "kpi-label", esc(label)));
  box.appendChild(el("strong", "kpi-value", esc(value)));
  box.appendChild(el("span", "kpi-note", esc(note)));
  return box;
}

function catChip(categoryId) {
  const c = categoryById(categoryId);
  return `<span class="chip"><span class="dot" style="background:${c.color}"></span>${esc(c.label)}</span>`;
}

const shortMonth = (m) => monthLabel(m).replace(" 2026", "").slice(0, 3);

// ---------------- Overview ----------------

export function overviewView(state) {
  const wrap = el("div", "view");
  const month = HOUSEHOLD.currentMonth;
  const totals = monthTotals(state.transactions, month);
  const prev = monthTotals(state.transactions, "2026-10");
  const savingsRate = totals.income > 0 ? (totals.net / totals.income) * 100 : 0;
  const spendByCat = categorySpending(state.transactions, month);
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);

  wrap.appendChild(
    el(
      "div",
      "page-head",
      `<h1>${esc(monthLabel(month))} at a glance</h1>
       <p>${esc(HOUSEHOLD.name)} · ${esc(HOUSEHOLD.members)}. Figures run to ${esc(prettyDate(HOUSEHOLD.today))}.</p>`,
    ),
  );

  const kpis = el("div", "kpi-grid");
  kpis.appendChild(kpi("Income this month", money(totals.income), `October was ${money(prev.income)}`, "good"));
  kpis.appendChild(kpi("Spending this month", money(totals.spending), `of ${money(totalBudget)} budgeted`, ""));
  kpis.appendChild(kpi("Left over", money(totals.net), totals.net >= 0 ? "Still to allocate or save" : "Spending is ahead of income", totals.net >= 0 ? "good" : "bad"));
  kpis.appendChild(kpi("Savings rate", `${savingsRate.toFixed(1)}%`, "Share of income not spent", savingsRate >= 20 ? "good" : ""));
  wrap.appendChild(kpis);

  const grid = el("div", "grid-2");

  const chartCard = card("Income vs spending", "Last six months. Hover a bar for the exact figure.");
  const months = monthsPresent(state.transactions);
  const groups = months.map((m) => {
    const t = monthTotals(state.transactions, m);
    return {
      label: monthLabel(m),
      short: shortMonth(m),
      values: [
        { name: "Income", value: t.income, color: "#16a34a" },
        { name: "Spending", value: t.spending, color: "#2563eb" },
      ],
    };
  });
  chartCard.appendChild(groupedBars(groups, "Grouped bar chart of monthly income and spending, June to November 2026"));
  grid.appendChild(chartCard);

  const donutCard = card("Where November went", "Spending by category this month.");
  const slices = expenseCategories()
    .map((c) => ({ label: c.label, value: spendByCat.get(c.id) ?? 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const donutWrap = el("div", "donut-wrap");
  donutWrap.appendChild(donutChart(slices, "Donut chart of November 2026 spending by category", "spent"));
  const legend = el("ul", "legend");
  for (const s of slices) {
    legend.appendChild(el("li", "", `<span class="dot" style="background:${s.color}"></span>${esc(s.label)} <strong>${money(s.value)}</strong>`));
  }
  donutWrap.appendChild(legend);
  donutCard.appendChild(donutWrap);
  grid.appendChild(donutCard);
  wrap.appendChild(grid);

  const lower = el("div", "grid-2");

  const budgetCard = card("Budgets needing attention", "Closest to their November limits.");
  const rows = expenseCategories()
    .map((c) => {
      const spent = spendByCat.get(c.id) ?? 0;
      const limit = state.budgets[c.id] ?? 0;
      return { c, spent, limit, pct: limit > 0 ? (spent / limit) * 100 : 0 };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 5);
  for (const r of rows) budgetCard.appendChild(budgetBar(r.c, r.spent, r.limit));
  budgetCard.appendChild(el("p", "card-link", `<a href="#/budgets">See all budgets →</a>`));
  lower.appendChild(budgetCard);

  const billsCard = card("Still to pay in November", `${unpaid.length} bills left, ${money(unpaidTotal)} in total.`);
  if (unpaid.length === 0) {
    billsCard.appendChild(el("p", "", "Everything due this month is paid. Nice work."));
  } else {
    const list = el("ul", "bill-mini");
    for (const b of [...unpaid].sort((a, b2) => a.dueDay - b2.dueDay)) {
      list.appendChild(
        el("li", "", `<span>${esc(b.name)}</span><span class="muted">due ${b.dueDay} Nov</span><strong>${money(b.amount)}</strong>`),
      );
    }
    billsCard.appendChild(list);
  }
  billsCard.appendChild(el("p", "card-link", `<a href="#/bills">Open bills &amp; subscriptions →</a>`));
  lower.appendChild(billsCard);
  wrap.appendChild(lower);

  const recent = card("Most recent activity", "The latest entries in the ledger.");
  recent.appendChild(transactionTable([...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 6), { compact: true }));
  recent.appendChild(el("p", "card-link", `<a href="#/transactions">See every transaction →</a>`));
  wrap.appendChild(recent);
  return wrap;
}

function budgetBar(category, spent, limit) {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  const status = pct > 100 ? "over" : pct >= 85 ? "near" : "ok";
  const row = el("div", "budget-row");
  row.innerHTML = `
    <div class="budget-row-head">
      <span>${catChip(category.id)}</span>
      <span class="budget-figures"><strong>${money(spent)}</strong> of ${money(limit)}</span>
    </div>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, Math.round(pct))}" aria-label="${esc(category.label)} budget ${Math.round(pct)} percent used">
      <span class="progress-fill ${status}" style="width:${Math.min(100, pct)}%"></span>
    </div>
    <span class="budget-status ${status}">${pct > 100 ? `${money(spent - limit)} over` : `${money(limit - spent)} left`} · ${pct.toFixed(0)}% used</span>`;
  return row;
}

// ---------------- Transactions ----------------

function transactionTable(rows, { compact = false, onDelete = null } = {}) {
  const table = el("table", "table");
  table.innerHTML = `<thead><tr>
    <th scope="col">Date</th><th scope="col">Description</th><th scope="col">Category</th>
    ${compact ? "" : '<th scope="col">Account</th>'}
    <th scope="col" class="num">Amount</th>${onDelete ? '<th scope="col"><span class="sr-only">Actions</span></th>' : ""}
  </tr></thead>`;
  const body = el("tbody");
  if (rows.length === 0) {
    body.innerHTML = `<tr><td colspan="6" class="empty">No transactions match. Try widening the filters.</td></tr>`;
  }
  for (const t of rows) {
    const tr = el("tr");
    tr.innerHTML = `
      <td class="nowrap">${esc(prettyDate(t.date))}</td>
      <td>${esc(t.description)}</td>
      <td>${catChip(t.category)}</td>
      ${compact ? "" : `<td>${esc(t.account)}</td>`}
      <td class="num ${t.amount < 0 ? "neg" : "pos"}">${esc(signedMoney(t.amount))}</td>`;
    if (onDelete) {
      const td = el("td", "num");
      const btn = el("button", "btn small ghost", "Delete");
      btn.type = "button";
      btn.setAttribute("aria-label", `Delete transaction ${t.description}`);
      btn.addEventListener("click", () => onDelete(t.id));
      td.appendChild(btn);
      tr.appendChild(td);
    }
    body.appendChild(tr);
  }
  table.appendChild(body);
  const scroller = el("div", "table-scroll");
  scroller.appendChild(table);
  return scroller;
}

export function transactionsView(state, rerender) {
  const wrap = el("div", "view");
  const ui = state.ui.tx;
  wrap.appendChild(
    el("div", "page-head", `<h1>Transactions</h1><p>Search, filter and sort the ledger. Adding an entry updates the dashboard, budgets and reports straight away.</p>`),
  );

  const filterCard = card("Find entries", "");
  const form = el("form", "filters");
  form.innerHTML = `
    <label>Search description
      <input type="search" name="q" value="${esc(ui.q)}" placeholder="e.g. market, salary, dentist">
    </label>
    <label>Month
      <select name="month">
        <option value="">All months</option>
        ${monthsPresent(state.transactions).map((m) => `<option value="${m}" ${ui.month === m ? "selected" : ""}>${esc(monthLabel(m))}</option>`).join("")}
      </select>
    </label>
    <label>Category
      <select name="category">
        <option value="">All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${ui.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
      </select>
    </label>
    <label>Type
      <select name="type">
        <option value="" ${ui.type === "" ? "selected" : ""}>Income &amp; spending</option>
        <option value="income" ${ui.type === "income" ? "selected" : ""}>Income only</option>
        <option value="expense" ${ui.type === "expense" ? "selected" : ""}>Spending only</option>
      </select>
    </label>
    <label>Sort by
      <select name="sort">
        <option value="date-desc" ${ui.sort === "date-desc" ? "selected" : ""}>Newest first</option>
        <option value="date-asc" ${ui.sort === "date-asc" ? "selected" : ""}>Oldest first</option>
        <option value="amount-desc" ${ui.sort === "amount-desc" ? "selected" : ""}>Largest amount</option>
        <option value="amount-asc" ${ui.sort === "amount-asc" ? "selected" : ""}>Smallest amount</option>
      </select>
    </label>`;
  form.addEventListener("input", () => {
    const data = new FormData(form);
    ui.q = String(data.get("q") ?? "");
    ui.month = String(data.get("month") ?? "");
    ui.category = String(data.get("category") ?? "");
    ui.type = String(data.get("type") ?? "");
    ui.sort = String(data.get("sort") ?? "date-desc");
    rerender({ keepFocus: true });
  });
  filterCard.appendChild(form);
  wrap.appendChild(filterCard);

  const filtered = state.transactions.filter((t) => {
    if (ui.q && !t.description.toLowerCase().includes(ui.q.toLowerCase())) return false;
    if (ui.month && monthOf(t.date) !== ui.month) return false;
    if (ui.category && t.category !== ui.category) return false;
    if (ui.type === "income" && t.amount < 0) return false;
    if (ui.type === "expense" && t.amount >= 0) return false;
    return true;
  });
  const sorted = [...filtered].sort((a, b) => {
    if (ui.sort === "date-asc") return a.date.localeCompare(b.date) || a.id - b.id;
    if (ui.sort === "amount-desc") return Math.abs(b.amount) - Math.abs(a.amount);
    if (ui.sort === "amount-asc") return Math.abs(a.amount) - Math.abs(b.amount);
    return b.date.localeCompare(a.date) || b.id - a.id;
  });
  const inSum = sorted.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outSum = sorted.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);

  const listCard = card("Ledger", `${sorted.length} entries · ${money(inSum)} in · ${money(outSum)} out · net ${signedMoney(inSum - outSum)}`);
  listCard.appendChild(
    transactionTable(sorted, {
      onDelete: (id) => {
        state.transactions = state.transactions.filter((t) => t.id !== id);
        rerender();
      },
    }),
  );
  const exportBtn = el("button", "btn", "Export this view as CSV");
  exportBtn.type = "button";
  exportBtn.addEventListener("click", () => {
    downloadCsv("juniper-ledger-transactions.csv", [
      ["Date", "Description", "Category", "Account", "Amount (USD)"],
      ...sorted.map((t) => [t.date, t.description, categoryById(t.category).label, t.account, t.amount.toFixed(2)]),
    ]);
  });
  listCard.appendChild(exportBtn);
  wrap.appendChild(listCard);

  const addCard = card("Add a transaction", "It joins the ledger immediately and every total recalculates.");
  const addForm = el("form", "add-form");
  addForm.innerHTML = `
    <label>Date <input type="date" name="date" value="${HOUSEHOLD.today}" required></label>
    <label>Description <input type="text" name="description" placeholder="e.g. Weekly shop" required maxlength="80"></label>
    <label>Kind
      <select name="kind">
        <option value="expense">Spending</option>
        <option value="income">Income</option>
      </select>
    </label>
    <label>Category
      <select name="category">${expenseCategories().map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select>
    </label>
    <label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
    <label>Account
      <select name="account">${ACCOUNTS.map((a) => `<option>${esc(a)}</option>`).join("")}</select>
    </label>
    <button type="submit" class="btn primary">Add transaction</button>
    <p class="form-note" role="status"></p>`;
  const kindSelect = addForm.querySelector('[name="kind"]');
  const catSelect = addForm.querySelector('[name="category"]');
  kindSelect.addEventListener("change", () => {
    const cats = kindSelect.value === "income" ? incomeCategories() : expenseCategories();
    catSelect.innerHTML = cats.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("");
  });
  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(addForm);
    const amount = Number(data.get("amount"));
    const note = addForm.querySelector(".form-note");
    if (!Number.isFinite(amount) || amount <= 0) {
      note.textContent = "Enter an amount above zero.";
      return;
    }
    state.transactions.push({
      id: allocateId(),
      date: String(data.get("date")),
      description: String(data.get("description")).trim(),
      category: String(data.get("category")),
      amount: kindSelect.value === "income" ? amount : -amount,
      account: String(data.get("account")),
    });
    rerender();
  });
  addCard.appendChild(addForm);
  wrap.appendChild(addCard);
  return wrap;
}

// ---------------- Budgets ----------------

export function budgetsView(state, rerender) {
  const wrap = el("div", "view");
  const month = state.ui.budgetMonth;
  const spendByCat = categorySpending(state.transactions, month);
  const totalLimit = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = [...spendByCat.values()].reduce((s, v) => s + v, 0);
  const overCount = expenseCategories().filter((c) => (spendByCat.get(c.id) ?? 0) > (state.budgets[c.id] ?? 0)).length;

  wrap.appendChild(
    el("div", "page-head", `<h1>Budgets by category</h1><p>Monthly limits for ${esc(monthLabel(month))}. Change a limit and the bars, statuses and dashboard update at once.</p>`),
  );

  const kpis = el("div", "kpi-grid");
  kpis.appendChild(kpi("Total budget", money(totalLimit), "Across all categories", ""));
  kpis.appendChild(kpi("Spent so far", money(totalSpent), `${totalLimit ? ((totalSpent / totalLimit) * 100).toFixed(0) : 0}% of the budget`, ""));
  kpis.appendChild(kpi("Budget remaining", money(totalLimit - totalSpent), totalLimit - totalSpent >= 0 ? "Still available this month" : "Over the combined budget", totalLimit - totalSpent >= 0 ? "good" : "bad"));
  kpis.appendChild(kpi("Categories over", String(overCount), overCount === 0 ? "Every category is within its limit" : "Categories past their limit", overCount ? "bad" : "good"));
  wrap.appendChild(kpis);

  const picker = card("Month", "");
  const select = el("select", "");
  select.setAttribute("aria-label", "Budget month");
  for (const m of monthsPresent(state.transactions)) {
    const opt = el("option", "", esc(monthLabel(m)));
    opt.value = m;
    opt.selected = m === month;
    select.appendChild(opt);
  }
  select.addEventListener("change", () => {
    state.ui.budgetMonth = select.value;
    rerender();
  });
  picker.appendChild(select);
  wrap.appendChild(picker);

  const grid = el("div", "grid-2");
  for (const c of expenseCategories()) {
    const spent = spendByCat.get(c.id) ?? 0;
    const limit = state.budgets[c.id] ?? 0;
    const cardEl = card(c.label, "");
    cardEl.appendChild(budgetBar(c, spent, limit));
    const form = el("form", "limit-form");
    form.innerHTML = `
      <label>Monthly limit (USD)
        <input type="number" name="limit" min="0" step="10" value="${limit}" aria-label="${esc(c.label)} monthly limit in dollars">
      </label>
      <button type="submit" class="btn small">Save limit</button>`;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = Number(new FormData(form).get("limit"));
      if (Number.isFinite(value) && value >= 0) {
        state.budgets[c.id] = value;
        rerender();
      }
    });
    cardEl.appendChild(form);
    grid.appendChild(cardEl);
  }
  wrap.appendChild(grid);
  return wrap;
}

// ---------------- Bills ----------------

export function billsView(state, rerender) {
  const wrap = el("div", "view");
  const bills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const paid = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const subs = bills.filter((b) => b.category === "subscriptions");
  const subsTotal = subs.reduce((s, b) => s + b.amount, 0);
  const todayDay = Number(HOUSEHOLD.today.slice(8, 10));

  wrap.appendChild(
    el("div", "page-head", `<h1>Bills &amp; subscriptions</h1><p>Everything recurring due in November 2026. Mark a bill paid and the remaining total updates.</p>`),
  );

  const kpis = el("div", "kpi-grid");
  kpis.appendChild(kpi("Due this month", money(total), `${bills.length} recurring bills`, ""));
  kpis.appendChild(kpi("Already paid", money(paid), `${bills.filter((b) => b.paid).length} bills settled`, "good"));
  kpis.appendChild(kpi("Still to pay", money(total - paid), `${bills.filter((b) => !b.paid).length} bills remaining`, total - paid > 0 ? "" : "good"));
  kpis.appendChild(kpi("Subscriptions", money(subsTotal), `${subs.length} monthly subscriptions`, ""));
  wrap.appendChild(kpis);

  const tableCard = card("November bills", "Sorted by due date.");
  const table = el("table", "table");
  table.innerHTML = `<thead><tr><th scope="col">Bill</th><th scope="col">Category</th><th scope="col">Due</th><th scope="col" class="num">Amount</th><th scope="col">Status</th></tr></thead>`;
  const body = el("tbody");
  for (const b of bills) {
    const tr = el("tr", b.paid ? "paid-row" : "");
    const dueNote = b.paid ? "Paid" : b.dueDay < todayDay ? "Overdue" : b.dueDay === todayDay ? "Due today" : `In ${b.dueDay - todayDay} days`;
    tr.innerHTML = `
      <td><strong>${esc(b.name)}</strong><br><span class="muted">${esc(b.recurring)}</span></td>
      <td>${catChip(b.category)}</td>
      <td class="nowrap">${b.dueDay} Nov 2026</td>
      <td class="num">${money(b.amount)}</td>`;
    const td = el("td");
    const btn = el("button", `btn small ${b.paid ? "ghost" : "primary"}`, b.paid ? "Mark unpaid" : "Mark paid");
    btn.type = "button";
    btn.setAttribute("aria-pressed", String(b.paid));
    btn.setAttribute("aria-label", `${b.paid ? "Mark unpaid" : "Mark paid"}: ${b.name}`);
    btn.addEventListener("click", () => {
      b.paid = !b.paid;
      rerender();
    });
    const status = el("span", `status-pill ${b.paid ? "paid" : dueNote === "Overdue" ? "overdue" : "due"}`, dueNote);
    td.appendChild(status);
    td.appendChild(btn);
    tr.appendChild(td);
    body.appendChild(tr);
  }
  table.appendChild(body);
  const scroller = el("div", "table-scroll");
  scroller.appendChild(table);
  tableCard.appendChild(scroller);
  wrap.appendChild(tableCard);

  const subCard = card("Subscriptions in detail", "Small monthly amounts add up over a year.");
  const list = el("ul", "bill-mini");
  for (const b of subs) {
    list.appendChild(el("li", "", `<span>${esc(b.name)}</span><span class="muted">${money(b.amount)} / month</span><strong>${money(b.amount * 12)} / year</strong>`));
  }
  subCard.appendChild(list);
  subCard.appendChild(el("p", "", `Together these subscriptions cost <strong>${money(subsTotal)}</strong> a month, or <strong>${money(subsTotal * 12)}</strong> a year.`));
  wrap.appendChild(subCard);
  return wrap;
}

// ---------------- Goals ----------------

export function goalsView(state, rerender) {
  const wrap = el("div", "view");
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const nov = monthTotals(state.transactions, HOUSEHOLD.currentMonth);

  wrap.appendChild(
    el("div", "page-head", `<h1>Savings goals</h1><p>What the household is putting money aside for. Add a contribution and progress updates everywhere.</p>`),
  );

  const kpis = el("div", "kpi-grid");
  kpis.appendChild(kpi("Saved so far", money(totalSaved), "Across all goals", "good"));
  kpis.appendChild(kpi("Combined target", money(totalTarget), `${state.goals.length} goals in progress`, ""));
  kpis.appendChild(kpi("Still to save", money(totalTarget - totalSaved), "To reach every target", ""));
  kpis.appendChild(kpi("November left over", money(nov.net), "Available to put towards goals", nov.net >= 0 ? "good" : "bad"));
  wrap.appendChild(kpis);

  const grid = el("div", "grid-2");
  const colors = ["#2563eb", "#16a34a", "#ea580c", "#7c3aed"];
  state.goals.forEach((g, i) => {
    const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
    const monthsLeft = Math.max(
      1,
      (Number(g.deadline.slice(0, 4)) - 2026) * 12 + Number(g.deadline.slice(5, 7)) - 11,
    );
    const perMonth = (g.target - g.saved) / monthsLeft;
    const cardEl = card(g.name, g.note);
    const row = el("div", "goal-row");
    row.appendChild(progressRing(pct, colors[i % colors.length], `${g.name}: ${money(g.saved)} saved of ${money(g.target)}`));
    row.appendChild(
      el(
        "div",
        "goal-figures",
        `<p><strong>${money(g.saved)}</strong> of ${money(g.target)}</p>
         <p class="muted">${money(g.target - g.saved)} to go by ${esc(prettyDate(g.deadline))}</p>
         <p class="muted">About ${moneyShort(perMonth)} a month from here</p>`,
      ),
    );
    cardEl.appendChild(row);
    const form = el("form", "limit-form");
    form.innerHTML = `
      <label>Add contribution (USD)
        <input type="number" name="amount" min="1" step="1" placeholder="50" aria-label="Contribution to ${esc(g.name)} in dollars">
      </label>
      <button type="submit" class="btn small primary">Add</button>`;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = Number(new FormData(form).get("amount"));
      if (Number.isFinite(value) && value > 0) {
        g.saved = Math.min(g.target, g.saved + value);
        rerender();
      }
    });
    cardEl.appendChild(form);
    if (g.saved >= g.target) cardEl.appendChild(el("p", "goal-done", "Goal reached — well done."));
    grid.appendChild(cardEl);
  });
  wrap.appendChild(grid);
  return wrap;
}

// ---------------- Reports ----------------

export function reportsView(state) {
  const wrap = el("div", "view");
  const months = monthsPresent(state.transactions);
  const labels = months.map(shortMonth);
  const income = months.map((m) => monthTotals(state.transactions, m).income);
  const spending = months.map((m) => monthTotals(state.transactions, m).spending);
  const net = months.map((m) => monthTotals(state.transactions, m).net);
  const month = HOUSEHOLD.currentMonth;
  const prevMonth = "2026-10";
  const cur = categorySpending(state.transactions, month);
  const prev = categorySpending(state.transactions, prevMonth);
  const curTotal = [...cur.values()].reduce((s, v) => s + v, 0) || 1;

  wrap.appendChild(
    el("div", "page-head", `<h1>Reports</h1><p>Six months of trends and a November category breakdown, with CSV exports for your own records.</p>`),
  );

  const trendCard = card("Monthly trend", "Income, spending and what was left over each month.");
  trendCard.appendChild(
    lineChart(
      [
        { name: "Income", color: "#16a34a", points: income },
        { name: "Spending", color: "#2563eb", points: spending },
        { name: "Left over", color: "#ea580c", points: net },
      ],
      labels,
      "Line chart of monthly income, spending and money left over, June to November 2026",
    ),
  );
  const summary = el("table", "table");
  summary.innerHTML = `<thead><tr><th scope="col">Month</th><th scope="col" class="num">Income</th><th scope="col" class="num">Spending</th><th scope="col" class="num">Left over</th><th scope="col" class="num">Savings rate</th></tr></thead>`;
  const sBody = el("tbody");
  months.forEach((m, i) => {
    const rate = income[i] > 0 ? (net[i] / income[i]) * 100 : 0;
    sBody.innerHTML += `<tr><td>${esc(monthLabel(m))}</td><td class="num pos">${money(income[i])}</td><td class="num neg">${money(spending[i])}</td><td class="num">${signedMoney(net[i])}</td><td class="num">${rate.toFixed(1)}%</td></tr>`;
  });
  summary.appendChild(sBody);
  const sScroll = el("div", "table-scroll");
  sScroll.appendChild(summary);
  trendCard.appendChild(sScroll);
  const exportSummary = el("button", "btn", "Export monthly summary CSV");
  exportSummary.type = "button";
  exportSummary.addEventListener("click", () => {
    downloadCsv("juniper-ledger-monthly-summary.csv", [
      ["Month", "Income (USD)", "Spending (USD)", "Left over (USD)", "Savings rate (%)"],
      ...months.map((m, i) => [monthLabel(m), income[i].toFixed(2), spending[i].toFixed(2), net[i].toFixed(2), (income[i] > 0 ? (net[i] / income[i]) * 100 : 0).toFixed(1)]),
    ]);
  });
  trendCard.appendChild(exportSummary);
  wrap.appendChild(trendCard);

  const catCard = card("November category breakdown", "Compared with October.");
  const rows = expenseCategories()
    .map((c) => {
      const value = cur.get(c.id) ?? 0;
      const before = prev.get(c.id) ?? 0;
      const change = value - before;
      return {
        label: c.label,
        value,
        color: c.color,
        detail: `${((value / curTotal) * 100).toFixed(1)}% of spending, ${change >= 0 ? "+" : "−"}${money(Math.abs(change))} vs October`,
        change,
        before,
      };
    })
    .sort((a, b) => b.value - a.value);
  catCard.appendChild(hBars(rows, "Horizontal bar chart of November 2026 spending by category"));
  const table = el("table", "table");
  table.innerHTML = `<thead><tr><th scope="col">Category</th><th scope="col" class="num">November</th><th scope="col" class="num">Share</th><th scope="col" class="num">October</th><th scope="col" class="num">Change</th></tr></thead>`;
  const tBody = el("tbody");
  for (const r of rows) {
    tBody.innerHTML += `<tr><td>${catChip(expenseCategories().find((c) => c.label === r.label).id)}</td><td class="num">${money(r.value)}</td><td class="num">${((r.value / curTotal) * 100).toFixed(1)}%</td><td class="num">${money(r.before)}</td><td class="num ${r.change > 0 ? "neg" : "pos"}">${r.change >= 0 ? "+" : "−"}${money(Math.abs(r.change))}</td></tr>`;
  }
  table.appendChild(tBody);
  const tScroll = el("div", "table-scroll");
  tScroll.appendChild(table);
  catCard.appendChild(tScroll);
  const exportCats = el("button", "btn", "Export category breakdown CSV");
  exportCats.type = "button";
  exportCats.addEventListener("click", () => {
    downloadCsv("juniper-ledger-november-categories.csv", [
      ["Category", "November 2026 (USD)", "Share (%)", "October 2026 (USD)", "Change (USD)"],
      ...rows.map((r) => [r.label, r.value.toFixed(2), ((r.value / curTotal) * 100).toFixed(1), r.before.toFixed(2), r.change.toFixed(2)]),
    ]);
  });
  catCard.appendChild(exportCats);
  wrap.appendChild(catCard);

  const insight = card("What stands out", "");
  const biggest = rows[0];
  const biggestRise = [...rows].sort((a, b) => b.change - a.change)[0];
  const avgNet = net.reduce((s, v) => s + v, 0) / net.length;
  insight.appendChild(
    el(
      "div",
      "",
      `<ul class="insights">
        <li><strong>${esc(biggest.label)}</strong> is the largest November cost at ${money(biggest.value)} (${((biggest.value / curTotal) * 100).toFixed(1)}% of spending).</li>
        <li>The biggest rise versus October is <strong>${esc(biggestRise.label)}</strong>, up ${money(biggestRise.change)}.</li>
        <li>Over six months the household kept an average of <strong>${money(avgNet)}</strong> a month after spending.</li>
        <li>November is on track to keep ${money(net[net.length - 1])} of ${money(income[income.length - 1])} income.</li>
      </ul>`,
    ),
  );
  wrap.appendChild(insight);
  return wrap;
}

export function missingView() {
  const wrap = el("div", "view");
  wrap.appendChild(el("div", "page-head", `<h1>Page not found</h1><p>That address does not match a page here. <a href="#/">Return to the overview</a>.</p>`));
  return wrap;
}
