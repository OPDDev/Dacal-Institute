import { $ } from "./utils.js";

async function mount(selector, url) {
  const response = await fetch(url);
  $(selector).innerHTML = await response.text();
}

function setupMobileMenu() {
  const toggle = $(".menu-toggle");
  const nav = $("#nav");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

// Loads the shared header and footer (partials/) into the page shell.
export const mountLayout = async () => {
  await Promise.all([mount("#site-header", "partials/header.html"), mount("#site-footer", "partials/footer.html")]);
  setupMobileMenu();
};
