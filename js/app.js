import { WHATSAPP_URL } from "./config.js";
import { $ } from "./core/utils.js";
import { startRouter } from "./core/router.js";
import { mountLayout } from "./core/layout.js";
import { initHome } from "./pages/home.js";
import { initCourses } from "./pages/courses.js";
import { initCourseDetail } from "./pages/course-detail.js";
import { initBundleDetail } from "./pages/bundle-detail.js";
import { initCertificates } from "./pages/certificates.js";
import { initProjects } from "./pages/projects.js";
import { initPortal } from "./pages/portal.js";
import { initStudy } from "./pages/study.js";
import { initAdmin } from "./pages/admin.js";
import { watchSession } from "./portal/session.js";

// Hash routes: #home, #courses, #course/<id>, #bundle/<id>, #certificates, #projects, #portal, #study/<courseId>, #admin
const ROUTES = {
  home: { page: "home", init: initHome, nav: "home" },
  courses: { page: "courses", init: initCourses, nav: "courses" },
  course: { page: "course-detail", init: initCourseDetail, nav: "courses" },
  bundle: { page: "bundle-detail", init: initBundleDetail, nav: "courses" },
  certificates: { page: "certificates", init: initCertificates, nav: "certificates" },
  projects: { page: "projects", init: initProjects, nav: "projects" },
  portal: { page: "portal", init: initPortal, nav: "portal" },
  study: { page: "study", init: initStudy, nav: "portal", fallback: "#portal" },
  admin: { page: "admin", init: initAdmin, nav: "admin" },
};

mountLayout().then(() => {
  $("#footer-wa").href = WHATSAPP_URL;
  watchSession();
  startRouter(ROUTES);
});

// Links with data-scroll-to="id" scroll to that element without changing the route.
document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-scroll-to]");
  if (!link) return;
  event.preventDefault();
  document.getElementById(link.dataset.scrollTo)?.scrollIntoView();
});
