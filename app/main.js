// Juniper Ledger: a household budget site on hash routes. All state lives in
// memory, seeded from data.js, so the site works offline with no network.
//
//   #/               overview dashboard
//   #/transactions   searchable ledger with an add form
//   #/budgets        category limits with progress bars
//   #/bills          recurring bills and subscriptions
//   #/goals          savings goals with contributions
//   #/reports        trends, breakdowns and CSV exports
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { HOUSEHOLD, seedBills, seedBudgets, seedGoals, seedTransactions } from "./data.js";
import { billsView, budgetsView, goalsView, missingView, overviewView, reportsView, transactionsView } from "./views.js";

const state = {
  transactions: seedTransactions(),
  budgets: seedBudgets(),
  bills: seedBills(),
  goals: seedGoals(),
  ui: {
    tx: { q: "", month: "", category: "", type: "", sort: "date-desc" },
    budgetMonth: HOUSEHOLD.currentMonth,
  },
};

const ROUTES = {
  "": { title: "Overview", view: () => overviewView(state) },
  "/": { title: "Overview", view: () => overviewView(state) },
  "/transactions": { title: "Transactions", view: () => transactionsView(state, rerender) },
  "/budgets": { title: "Budgets", view: () => budgetsView(state, rerender) },
  "/bills": { title: "Bills & subscriptions", view: () => billsView(state, rerender) },
  "/goals": { title: "Savings goals", view: () => goalsView(state, rerender) },
  "/reports": { title: "Reports", view: () => reportsView(state) },
};

const app = document.getElementById("app");
const navLinks = document.querySelectorAll("[data-route]");

function routePath() {
  const hash = location.hash.replace(/^#/, "");
  return hash === "" ? "/" : hash;
}

function render({ keepFocus = false } = {}) {
  window.__shotReady = false;
  const path = routePath();
  const route = ROUTES[path];
  const active = document.activeElement;
  const focusKey = keepFocus && active ? active.getAttribute("name") : null;
  const focusValue = keepFocus && active && "value" in active ? active.value : null;
  const selection = keepFocus && active && typeof active.selectionStart === "number" ? active.selectionStart : null;

  app.replaceChildren(route ? route.view() : missingView());
  document.title = `${route ? route.title : "Not found"} | Juniper Ledger`;

  for (const link of navLinks) {
    const target = link.getAttribute("data-route");
    const isCurrent = target === path || (target === "/" && path === "");
    link.classList.toggle("current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  if (!keepFocus) window.scrollTo(0, 0);
  if (focusKey) {
    const next = app.querySelector(`[name="${focusKey}"]`);
    if (next) {
      next.focus();
      if (focusValue !== null && "value" in next) next.value = focusValue;
      if (selection !== null && typeof next.setSelectionRange === "function") {
        try {
          next.setSelectionRange(selection, selection);
        } catch {
          // Search inputs may not support selection ranges everywhere.
        }
      }
    }
  }
  window.__shotReady = true;
}

function rerender(options = {}) {
  render(options);
}

window.addEventListener("hashchange", () => render());
render();
