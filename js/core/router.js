import { $, $$ } from "./utils.js";

const cache = new Map();

async function loadPage(name) {
  if (!cache.has(name)) {
    const response = await fetch(`pages/${name}.html`);
    if (!response.ok) throw new Error(`Page not found: ${name}`);
    cache.set(name, await response.text());
  }
  return cache.get(name);
}

// routes: { key: { page, init?, nav } }. Hash format: #key or #key/param
export function startRouter(routes) {
  async function render() {
    const [key, param] = (location.hash || "#home").slice(1).split("/");
    const route = routes[key] || routes.home;
    const app = $("#app");
    try {
      app.innerHTML = await loadPage(route.page);
    } catch {
      app.innerHTML = `<section class="page"><div class="wrap"><h2>Não foi possível carregar a página.</h2></div></section>`;
      return;
    }
    if (route.init && (await route.init(param)) === false) { location.hash = "#courses"; return; }
    $$("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.page === route.nav));
    window.scrollTo(0, 0);
  }
  addEventListener("hashchange", render);
  render();
}
