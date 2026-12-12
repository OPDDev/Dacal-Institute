import { $ } from "../core/utils.js";

// Photo carousel on the login screen.
let slideshowInterval = 0;
let slideshowTrack = null;

export function startPortalSlideshow() {
  const gallery = $("#portal-gallery");
  if (slideshowInterval) return;
  const track = gallery.querySelector(".portal-slides");
  const slides = [...track.querySelectorAll(".portal-slide:not([data-slide-clone])")];
  if (slides.length < 2) return;

  let activeIndex = 0;
  let clone = track.querySelector("[data-slide-clone]");
  if (!clone) {
    clone = slides[0].cloneNode(true);
    clone.dataset.slideClone = "true";
    clone.alt = "";
    clone.setAttribute("aria-hidden", "true");
    track.append(clone);
  }

  track.style.transition = "none";
  track.style.transform = "translateX(0)";
  slides.forEach((slide, index) => {
    slide.setAttribute("aria-hidden", String(index !== activeIndex));
  });
  requestAnimationFrame(() => { track.style.transition = ""; });
  slideshowTrack = track;
  track.ontransitionend = (event) => {
    if (event.propertyName !== "transform" || activeIndex !== slides.length) return;
    track.style.transition = "none";
    activeIndex = 0;
    track.style.transform = "translateX(0)";
    slides[0].setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => { track.style.transition = ""; });
  };

  slideshowInterval = window.setInterval(() => {
    if (!gallery.isConnected) {
      stopPortalSlideshow();
      return;
    }

    slides[activeIndex].setAttribute("aria-hidden", "true");
    activeIndex = (activeIndex + 1) % slides.length;
    if (activeIndex === 0) {
      activeIndex = slides.length;
    } else {
      slides[activeIndex].setAttribute("aria-hidden", "false");
    }
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
  }, 5000);
}

export function stopPortalSlideshow() {
  if (slideshowInterval) clearInterval(slideshowInterval);
  slideshowInterval = 0;
  if (slideshowTrack) slideshowTrack.ontransitionend = null;
  slideshowTrack = null;
}
