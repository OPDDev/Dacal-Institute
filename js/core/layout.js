import { $ } from "./utils.js";

async function mount(selector, url) {
  const response = await fetch(url);
  $(selector).innerHTML = await response.text();
}

// Loads the shared header and footer (partials/) into the page shell.
export const mountLayout = () =>
  Promise.all([mount("#site-header", "partials/header.html"), mount("#site-footer", "partials/footer.html")]);
