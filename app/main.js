// Router + wiring for Bargain Friday. Hash routes: #/ is the deal list (filters live in the
// query part of the hash), #/deal/<id> is one deal. No network, no storage, no cookies.

import { deals } from "./data.js";
import { filterStateFromHash, renderList, renderDetail, renderStats } from "./views.js";

const app = document.getElementById("app");
const statbar = document.getElementById("statbar");

function currentRoute() {
  const hash = location.hash || "#/";
  const path = hash.split("?")[0];
  if (path.startsWith("#/deal/")) return { page: "detail", id: path.slice("#/deal/".length) };
  return { page: "list" };
}

function render() {
  statbar.innerHTML = renderStats();
  const route = currentRoute();
  if (route.page === "detail") {
    app.innerHTML = renderDetail(route.id);
    document.title = "Bargain Friday — deal detail";
    return;
  }
  const state = filterStateFromHash();
  app.innerHTML = renderList(state);
  document.title = "Bargain Friday — Real Black Friday Deals, Checked Today";
  wireControls(state);
}

function pushState(state) {
  const params = [];
  if (state.q) params.push("q=" + encodeURIComponent(state.q));
  if (state.category !== "All") params.push("cat=" + encodeURIComponent(state.category));
  if (state.store !== "All") params.push("store=" + encodeURIComponent(state.store));
  if (state.minOff) params.push("off=" + state.minOff);
  if (state.sort !== "discount") params.push("sort=" + state.sort);
  location.hash = "#/" + (params.length ? "?" + params.join("&") : "");
}

function wireControls(state) {
  const q = document.getElementById("q");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  let timer = 0;
  q.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = q.value;
      pushState(state);
    }, 200);
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    pushState(state);
  });
  minoff.addEventListener("change", () => {
    state.minOff = parseInt(minoff.value, 10) || 0;
    pushState(state);
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    pushState(state);
  });
  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      state.category = chip.getAttribute("data-cat");
      pushState(state);
    });
  }
}

window.addEventListener("hashchange", render);
render();
