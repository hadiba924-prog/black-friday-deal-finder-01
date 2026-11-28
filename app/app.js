// SaleSleuth — renders the deal list, search + filters, and per-deal pages.
// All data lives in data.js; nothing here fetches anything over the network.

import { DEALS, CATEGORIES, STORES, CHECKED_ON, CHECKED_NOTE } from "./data.js";

const grid = document.getElementById("deal-grid");
const detail = document.getElementById("detail");
const resultLine = document.getElementById("result-line");
const searchInput = document.getElementById("search");
const storeFilter = document.getElementById("store-filter");
const discountFilter = document.getElementById("discount-filter");
const verdictFilter = document.getElementById("verdict-filter");
const sortSelect = document.getElementById("sort");
const chipsBox = document.getElementById("category-chips");
const statsBox = document.getElementById("stats");

document.getElementById("checked-note").textContent = CHECKED_NOTE;

const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });

const pctOff = (d) => Math.round(((d.was - d.sale) / d.was) * 100);
const saved = (d) => d.was - d.sale;

const VERDICT_LABEL = { "new-low": "New low", strong: "Strong deal", routine: "Routine deal" };

let activeCategory = "";

// ---- stats bar ----
function renderStats() {
  const totalSaved = DEALS.reduce((sum, d) => sum + saved(d), 0);
  const avgOff = Math.round(DEALS.reduce((sum, d) => sum + pctOff(d), 0) / DEALS.length);
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  const best = DEALS.reduce((a, b) => (pctOff(b) > pctOff(a) ? b : a), DEALS[0]);
  statsBox.innerHTML = [
    [`${DEALS.length}`, "verified deals"],
    [`${avgOff}%`, "average discount"],
    [`${money(totalSaved)}`, "total savings if you bought one of each"],
    [`${newLows}`, "at their lowest price ever"],
    [`${pctOff(best)}% off`, `best cut: ${best.name}`],
  ]
    .map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`)
    .join("");
}

// ---- filter controls ----
function buildControls() {
  for (const store of STORES) {
    const opt = document.createElement("option");
    opt.value = store;
    opt.textContent = store;
    storeFilter.appendChild(opt);
  }
  const allChip = chipButton("", "All categories");
  chipsBox.appendChild(allChip);
  for (const cat of CATEGORIES) chipsBox.appendChild(chipButton(cat, cat));
}

function chipButton(value, label) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "chip" + (value === activeCategory ? " active" : "");
  btn.textContent = label;
  btn.setAttribute("aria-pressed", value === activeCategory ? "true" : "false");
  btn.addEventListener("click", () => {
    activeCategory = value;
    for (const c of chipsBox.children) {
      c.classList.toggle("active", c === btn);
      c.setAttribute("aria-pressed", c === btn ? "true" : "false");
    }
    renderList();
  });
  return btn;
}

// ---- deal list ----
function currentDeals() {
  const q = searchInput.value.trim().toLowerCase();
  const store = storeFilter.value;
  const minOff = Number(discountFilter.value);
  const verdict = verdictFilter.value;

  let list = DEALS.filter((d) => {
    if (activeCategory && d.category !== activeCategory) return false;
    if (store && d.store !== store) return false;
    if (pctOff(d) < minOff) return false;
    if (verdict && d.verdict !== verdict) return false;
    if (q && !(d.name + " " + d.store + " " + d.category + " " + d.blurb).toLowerCase().includes(q)) return false;
    return true;
  });

  const by = sortSelect.value;
  const sorts = {
    discount: (a, b) => pctOff(b) - pctOff(a),
    saving: (a, b) => saved(b) - saved(a),
    "price-asc": (a, b) => a.sale - b.sale,
    "price-desc": (a, b) => b.sale - a.sale,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(sorts[by] ?? sorts.discount);
}

function cardHtml(d) {
  return `<article class="deal-card">
    <div class="deal-top">
      <span class="store-pill">${d.store}</span>
      <span class="off-badge">−${pctOff(d)}%</span>
    </div>
    <h3 class="deal-name"><a href="#/deal/${d.id}">${d.name}</a></h3>
    <p class="deal-blurb">${d.blurb}</p>
    <div class="price-row">
      <span class="sale-price">${money(d.sale)}</span>
      <span class="was-price">was <s>${money(d.was)}</s></span>
      <span class="save-price">save ${money(saved(d))}</span>
    </div>
    <div class="verdict">
      <span class="vtag v-${d.verdict}">${VERDICT_LABEL[d.verdict]}</span>
      <p class="verdict-note">${d.verdictNote}</p>
    </div>
    <p class="deal-meta">${d.category} &middot; checked ${CHECKED_ON}<br><span class="src">Source: ${d.source}</span></p>
    <a class="store-btn" href="${d.link}" target="_blank" rel="noopener">View at ${d.store} &nearr;</a>
  </article>`;
}

function renderList() {
  const list = currentDeals();
  resultLine.innerHTML =
    list.length === DEALS.length
      ? `Showing <b>all ${DEALS.length} deals</b> — sorted by biggest discount.`
      : `Showing <b>${list.length} of ${DEALS.length} deals</b>.`;
  if (!list.length) {
    grid.innerHTML = `<div class="empty"><p><strong>No deals match those filters.</strong></p>
      <p>Try a different search, a lower discount, or another store.</p>
      <button type="button" id="clear-filters">Clear all filters</button></div>`;
    document.getElementById("clear-filters").addEventListener("click", clearFilters);
    return;
  }
  grid.innerHTML = list.map(cardHtml).join("");
}

function clearFilters() {
  searchInput.value = "";
  storeFilter.value = "";
  discountFilter.value = "0";
  verdictFilter.value = "";
  sortSelect.value = "discount";
  activeCategory = "";
  for (const c of chipsBox.children) {
    const on = c.textContent === "All categories";
    c.classList.toggle("active", on);
    c.setAttribute("aria-pressed", on ? "true" : "false");
  }
  renderList();
}

// ---- per-deal page (hash route #/deal/<id>) ----
function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) {
    detail.hidden = true;
    grid.hidden = false;
    return;
  }
  grid.hidden = true;
  resultLine.textContent = "";
  detail.hidden = false;
  detail.innerHTML = `<a class="back" href="#/">&larr; Back to all ${DEALS.length} deals</a>
    <div class="deal-top">
      <span class="store-pill">${d.store}</span>
      <span class="off-badge">−${pctOff(d)}%</span>
    </div>
    <h2>${d.name}</h2>
    <p class="deal-blurb">${d.blurb}</p>
    <div class="price-row">
      <span class="sale-price">${money(d.sale)}</span>
      <span class="was-price">was <s>${money(d.was)}</s></span>
      <span class="save-price">you save ${money(saved(d))}</span>
    </div>
    <div class="verdict">
      <span class="vtag v-${d.verdict}">${VERDICT_LABEL[d.verdict]}</span>
      <p class="verdict-note">${d.verdictNote}</p>
    </div>
    <dl>
      <div><dt>Category</dt><dd>${d.category}</dd></div>
      <div><dt>Store</dt><dd>${d.store}</dd></div>
      <div><dt>Sale price</dt><dd>${money(d.sale)}</dd></div>
      <div><dt>Usual price</dt><dd>${money(d.was)}</dd></div>
      <div><dt>Discount</dt><dd>${pctOff(d)}% off (save ${money(saved(d))})</dd></div>
      <div><dt>Price checked</dt><dd>${CHECKED_ON}</dd></div>
      <div><dt>Where the price was read</dt><dd>${d.source}</dd></div>
    </dl>
    <a class="store-btn" href="${d.link}" target="_blank" rel="noopener">View at ${d.store} &nearr;</a>`;
  window.scrollTo({ top: 0 });
}

function route() {
  // Deep link: hash route #/deal/<id>, or a ?deal=<id> query (handy for
  // screenshots and sharing, since some tools drop the hash fragment).
  const params = new URLSearchParams(window.location.search);
  const queryDeal = params.get("deal");
  const m = window.location.hash.match(/^#\/deal\/([\w-]+)$/);
  const id = m ? m[1] : queryDeal;
  if (id) renderDetail(id);
  else {
    detail.hidden = true;
    grid.hidden = false;
    renderList();
  }
}

for (const el of [searchInput, storeFilter, discountFilter, verdictFilter, sortSelect]) {
  el.addEventListener("input", renderList);
  el.addEventListener("change", renderList);
}
window.addEventListener("hashchange", route);

renderStats();
buildControls();
route();
