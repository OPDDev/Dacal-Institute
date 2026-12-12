import { isConfigured } from "../core/db.js";
import { $ } from "../core/utils.js";
import { sessionReady, getUser, isAdmin } from "../portal/session.js";
import { initStudentsTab } from "../admin/students.js";
import { initContentTab } from "../admin/content.js";

export async function initAdmin() {
  await sessionReady;
  if (!isConfigured || !getUser() || !isAdmin()) {
    $("#admin-denied").classList.remove("hidden");
    return;
  }
  $("#admin-panel").classList.remove("hidden");

  const show = (tab) => {
    $("#tab-students").classList.toggle("active", tab === "students");
    $("#tab-content").classList.toggle("active", tab === "content");
    $("#admin-students").classList.toggle("hidden", tab !== "students");
    $("#admin-content").classList.toggle("hidden", tab !== "content");
  };
  let contentReady = false;
  $("#tab-students").onclick = () => show("students");
  $("#tab-content").onclick = () => {
    show("content");
    if (!contentReady) { contentReady = true; initContentTab($("#admin-content")); }
  };
  initStudentsTab($("#admin-students"));
}
