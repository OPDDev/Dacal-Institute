import { courseById } from "../data/courses.js";
import { bundleById, bundleTotals } from "../data/bundles.js";
import { $, escapeHtml as esc, formatBRL as brl, whatsappLink } from "../core/utils.js";

export function initBundleDetail(id) {
  const bundle = bundleById(id);
  if (!bundle) return false;
  const t = bundleTotals(bundle);
  $("#bd-hero").style.setProperty("--c", bundle.color);
  $("#bd-body").style.setProperty("--c", bundle.color);
  $("#bd-icon").textContent = bundle.icon;
  $("#bd-name").textContent = bundle.name;
  $("#bd-tagline").textContent = bundle.tagline;
  $("#bd-schedule").textContent = bundle.schedule;
  $("#bd-old").textContent = brl(t.full);
  $("#bd-price").textContent = brl(t.price);
  $("#bd-percent").textContent = `Desconto de ${t.percent}%`;
  $("#bd-buy").href = whatsappLink("Olá! Quero contratar o pacote " + bundle.name);
  $("#bd-included").innerHTML = bundle.courseIds.map((cid) => {
    const c = courseById(cid);
    return `<a href="#course/${cid}"><span>${esc(c.name)}</span><span>${brl(c.price)}</span></a>`;
  }).join("");
  $("#bd-reasons").innerHTML = [
    `Você economiza ${brl(t.saving)} em relação aos cursos separados`,
    "Os cursos se complementam e aceleram o seu aprendizado",
    "Acompanhamento do professor e acesso ao portal do aluno",
  ].map((r) => `<li>${esc(r)}</li>`).join("");
}
