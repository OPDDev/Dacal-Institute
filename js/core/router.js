import { $, $$ } from "./utils.js";

const cache = new Map();
let renderCurrent = () => {};
let renderId = 0;

async function loadPage(name) {
  if (!cache.has(name)) {
    const response = await fetch(`pages/${name}.html`);
    if (!response.ok) throw new Error(`Page not found: ${name}`);
    cache.set(name, await response.text());
  }
  return cache.get(name);
}

// Renders the current page again (for example after signing in) without scrolling to the top.
export const refreshRoute = () => renderCurrent(true);

// routes: { key: { page, init?, nav, fallback? } }. Hash format: #key or #key/param
export function startRouter(routes) {
  async function render(keepScroll = false) {
    const id = ++renderId;
    const [key, param] = (location.hash || "#home").slice(1).split("/");
    const route = routes[key] || routes.home;
    const app = $("#app");
    let html;
    try {
      html = await loadPage(route.page);
    } catch {
      app.innerHTML = `<section class="page"><div class="wrap"><h2>Não foi possível carregar a página.</h2></div></section>`;
      return;
    }
    if (id !== renderId) return;
    app.innerHTML = html;
    const result = route.init ? await route.init(param) : true;
    if (id !== renderId) return;
    if (result === false) { location.hash = route.fallback || "#courses"; return; }
    $$("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.page === route.nav));
    if (keepScroll !== true) window.scrollTo(0, 0);
  }
  renderCurrent = render;
  addEventListener("hashchange", () => render());
  render();
}
