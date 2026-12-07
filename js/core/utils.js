import { WHATSAPP_URL } from "../config.js";

export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => [...document.querySelectorAll(selector)];

export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const say = (el, text, kind = "") => { el.textContent = text; el.className = "msg " + kind; };
export const formatDate = (date) => new Date(date).toLocaleDateString("pt-BR");
export const formatBRL = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
export const whatsappLink = (text) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
