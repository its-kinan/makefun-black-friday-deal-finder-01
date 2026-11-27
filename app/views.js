// Renderers for Bargain Friday: the deal list, the deal detail page, and the filter controls.
// Every deal card shows product, store, sale price, usual price, discount, verdict, check
// time, source and the store link — the same fields on the list and on the detail page.

import { deals, CATEGORIES, STORES, CHECKED_DAY } from "./data.js";
import { money, discountPct, saved, checkedLabel, VERDICT_LABEL } from "./format.js";

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function verdictClass(v) {
  return v === "newlow" ? "newlow" : v === "strong" ? "strong" : "routine";
}

export function dealCard(d) {
  return (
    '<article class="card">' +
    '<h3><a href="#/deal/' + d.id + '">' + esc(d.title) + "</a></h3>" +
    '<div class="meta">' + esc(d.store) + " · " + esc(d.category) + "</div>" +
    '<div class="prices"><span class="now">' + money(d.price) + '</span><span class="was">' + money(d.was) + '</span><span class="save">Save ' + money(saved(d)) + '</span><span class="off">−' + discountPct(d) + "%</span></div>" +
    '<span class="verdict ' + verdictClass(d.verdict) + '">' + VERDICT_LABEL[d.verdict] + "</span>" +
    '<p class="why">' + esc(d.why) + "</p>" +
    '<div class="cardfoot"><span>Checked ' + checkedLabel(d.checked) + "</span>" +
    '<a class="shopbtn" href="' + esc(d.url) + '" target="_blank" rel="noopener">Shop at ' + esc(d.store) + " →</a></div>" +
    "</article>"
  );
}

export function filterStateFromHash() {
  const state = { q: "", category: "All", store: "All", minOff: 0, sort: "discount" };
  const hash = location.hash || "#/";
  const query = hash.split("?")[1] || "";
  for (const pair of query.split("&")) {
    if (!pair) continue;
    const [k, v] = pair.split("=");
    const val = decodeURIComponent((v || "").replace(/\+/g, " "));
    if (k === "q") state.q = val;
    if (k === "cat") state.category = val;
    if (k === "store") state.store = val;
    if (k === "off") state.minOff = parseInt(val, 10) || 0;
    if (k === "sort") state.sort = val;
  }
  return state;
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "discount") list = [...list].sort((a, b) => discountPct(b) - discountPct(a));
  if (state.sort === "saving") list = [...list].sort((a, b) => saved(b) - saved(a));
  if (state.sort === "price") list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === "newlow") {
    const rank = { newlow: 0, strong: 1, routine: 2 };
    list = [...list].sort((a, b) => rank[a.verdict] - rank[b.verdict] || discountPct(b) - discountPct(a));
  }
  return list;
}

export function renderList(state) {
  const list = applyFilters(state);
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const newLows = deals.filter((d) => d.verdict === "newlow").length;
  const options = (items, current) =>
    items.map((x) => '<option value="' + esc(x) + '"' + (x === current ? " selected" : "") + ">" + esc(x) + "</option>").join("");
  const chips = CATEGORIES.map(
    (c) => '<button class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (state.category === c) + '">' + esc(c) + "</button>",
  ).join("");
  const cards = list.map(dealCard).join("");
  return (
    "<h1>Black Friday deals, checked " + CHECKED_DAY + "</h1>" +
    '<p class="lede">' + deals.length + " real deals across " + STORES.length + " stores. Best first by discount — " +
    newLows + " of them are new lows. Total savings on this page: <b>" + money(totalSaved) + "</b>.</p>" +
    '<div class="controls">' +
    '<div class="searchrow">' +
    '<input type="search" id="q" placeholder="Search a product, store or category…" value="' + esc(state.q) + '" aria-label="Search deals">' +
    '<select id="store" aria-label="Filter by store"><option value="All">All stores</option>' + options(STORES, state.store) + "</select>" +
    '<select id="minoff" aria-label="Minimum discount"><option value="0">Any discount</option>' +
    [20, 30, 40, 50, 60].map((n) => '<option value="' + n + '"' + (state.minOff === n ? " selected" : "") + ">" + n + "% off or more</option>").join("") + "</select>" +
    '<select id="sort" aria-label="Sort deals">' +
    '<option value="discount"' + (state.sort === "discount" ? " selected" : "") + ">Biggest discount first</option>" +
    '<option value="saving"' + (state.sort === "saving" ? " selected" : "") + ">Biggest saving ($) first</option>" +
    '<option value="price"' + (state.sort === "price" ? " selected" : "") + ">Lowest price first</option>" +
    '<option value="newlow"' + (state.sort === "newlow" ? " selected" : "") + ">New lows first</option>" +
    "</select></div>" +
    '<div class="chips"><button class="chip" data-cat="All" aria-pressed="' + (state.category === "All") + '">All categories</button>' + chips + "</div>" +
    '<div class="legend"><span><b class="verdict newlow">NEW LOW</b> lowest price tracked</span><span><b class="verdict strong">STRONG</b> deep cut, real usual price</span><span><b class="verdict routine">ROUTINE</b> small cut or cheaper elsewhere</span></div>' +
    "</div>" +
    '<p class="countline">Showing <b>' + list.length + " of " + deals.length + "</b> deals" +
    (state.q || state.category !== "All" || state.store !== "All" || state.minOff ? " — filters applied" : "") + "</p>" +
    (cards ? '<div class="grid">' + cards + "</div>" : '<p class="countline">No deals match those filters. Try clearing the search or lowering the discount.</p>')
  );
}

export function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    return '<div class="notfound"><h1>Deal not found</h1><p class="lede">That deal is not on this page. <a href="#/">Back to all deals</a>.</p></div>';
  }
  const sameProduct = deals.filter((x) => x.title === d.title && x.id !== d.id);
  const compare = sameProduct.length
    ? "<p class=\"why\">Same product elsewhere: " +
      sameProduct.map((x) => esc(x.store) + " " + money(x.price)).join(", ") +
      " — this listing is " + (d.price <= sameProduct[0].price ? "the cheapest of the two." : "not the cheapest; the other store wins.") + "</p>"
    : "";
  return (
    '<a class="backlink" href="#/">← All deals</a>' +
    '<div class="detail">' +
    "<h1>" + esc(d.title) + "</h1>" +
    '<div class="meta">' + esc(d.store) + " · " + esc(d.category) + "</div>" +
    '<div class="prices"><span class="now">' + money(d.price) + '</span><span class="was">' + money(d.was) + '</span><span class="save">Save ' + money(saved(d)) + '</span><span class="off">−' + discountPct(d) + "%</span></div>" +
    '<span class="verdict ' + verdictClass(d.verdict) + '">' + VERDICT_LABEL[d.verdict] + "</span>" +
    '<p class="why">' + esc(d.why) + "</p>" + compare +
    "<dl class=\"kv\">" +
    "<dt>Store</dt><dd>" + esc(d.store) + "</dd>" +
    "<dt>Sale price</dt><dd>" + money(d.price) + "</dd>" +
    "<dt>Usual price</dt><dd>" + money(d.was) + "</dd>" +
    "<dt>Discount</dt><dd>−" + discountPct(d) + "% (save " + money(saved(d)) + ")</dd>" +
    "<dt>Price checked</dt><dd>" + checkedLabel(d.checked) + "</dd>" +
    "<dt>Where checked</dt><dd>" + esc(d.source) + "</dd>" +
    "</dl>" +
    '<a class="shopbtn" href="' + esc(d.url) + '" target="_blank" rel="noopener">Shop at ' + esc(d.store) + " →</a>" +
    "</div>"
  );
}

export function renderStats() {
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const newLows = deals.filter((d) => d.verdict === "newlow").length;
  return (
    "<span><b>" + deals.length + "</b> deals</span>" +
    "<span><b>" + newLows + "</b> new lows</span>" +
    "<span><b>" + money(totalSaved) + "</b> total savings</span>" +
    '<span class="hot">Checked ' + CHECKED_DAY + "</span>"
  );
}
