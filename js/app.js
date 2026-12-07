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
import { initPortal, watchSession } from "./pages/portal.js";

// Hash routes: #home, #courses, #course/<id>, #bundle/<id>, #certificates, #projects, #portal
const ROUTES = {
  home: { page: "home", init: initHome, nav: "home" },
  courses: { page: "courses", init: initCourses, nav: "courses" },
  course: { page: "course-detail", init: initCourseDetail, nav: "courses" },
  bundle: { page: "bundle-detail", init: initBundleDetail, nav: "courses" },
  certificates: { page: "certificates", init: initCertificates, nav: "certificates" },
  projects: { page: "projects", init: initProjects, nav: "projects" },
  portal: { page: "portal", init: initPortal, nav: "portal" },
};

mountLayout().then(() => {
  $("#footer-wa").href = WHATSAPP_URL;
  watchSession();
  startRouter(ROUTES);
});
