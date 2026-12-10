const AUTOPLAY_SPEED = 30;
const INTERACTION_PAUSE = 4000;

function cloneCards(cards) {
  return cards.map((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    return clone;
  });
}

export function initStudentAnalysisCarousel(strip) {
  if (!strip || strip.dataset.carouselReady === "true" || !strip.children.length) return;
  strip.dataset.carouselReady = "true";

  const wrapper = strip.closest(".analysis-carousel");
  const previous = wrapper.querySelector(".analysis-carousel-prev");
  const next = wrapper.querySelector(".analysis-carousel-next");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const originalCards = [...strip.children];
  const before = cloneCards(originalCards);
  const after = cloneCards(originalCards);
  const middleStart = originalCards[0];
  strip.prepend(...before);
  strip.append(...after);

  let loopWidth = middleStart.getBoundingClientRect().left - strip.getBoundingClientRect().left;
  strip.scrollLeft = loopWidth;

  function normalizeScroll() {
    if (!loopWidth) return;
    while (strip.scrollLeft < loopWidth) strip.scrollLeft += loopWidth;
    while (strip.scrollLeft >= loopWidth * 2) strip.scrollLeft -= loopWidth;
  }

  let moveFrame = 0;
  strip.addEventListener("scroll", () => {
    if (!moveFrame) normalizeScroll();
  }, { passive: true });

  function move(direction) {
    const first = strip.firstElementChild;
    const second = first.nextElementSibling;
    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const start = strip.scrollLeft;
    const target = start + distance * direction;
    if (prefersReducedMotion) {
      strip.scrollLeft = target;
      normalizeScroll();
      return;
    }

    if (moveFrame) cancelAnimationFrame(moveFrame);
    let startedAt;
    function animateMove(timestamp) {
      if (startedAt === undefined) startedAt = timestamp;
      const progress = Math.min((timestamp - startedAt) / 450, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      strip.scrollLeft = start + (target - start) * eased;
      if (progress < 1) {
        moveFrame = requestAnimationFrame(animateMove);
      } else {
        moveFrame = 0;
        strip.scrollLeft = target;
        normalizeScroll();
      }
    }
    moveFrame = requestAnimationFrame(animateMove);
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));

  let pauseUntil = 0;
  const controls = wrapper.querySelector(".analysis-carousel-controls");
  function pauseAfterInteraction() {
    pauseUntil = performance.now() + INTERACTION_PAUSE;
  }

  controls.addEventListener("pointerdown", pauseAfterInteraction);
  controls.addEventListener("keydown", pauseAfterInteraction);
  controls.addEventListener("focusin", pauseAfterInteraction);
  wrapper.addEventListener("focusout", (event) => {
    if (controls.contains(event.target) && !controls.contains(event.relatedTarget)) {
      pauseUntil = 0;
    }
  });

  if (prefersReducedMotion) return;

  let previousFrame = 0;
  let fractionalScroll = 0;
  function animate(timestamp) {
    if (!strip.isConnected) return;
    if (previousFrame && timestamp >= pauseUntil) {
      fractionalScroll += ((timestamp - previousFrame) * AUTOPLAY_SPEED) / 1000;
      const pixels = Math.floor(fractionalScroll);
      if (pixels > 0) {
        fractionalScroll -= pixels;
        strip.scrollLeft += pixels;
        normalizeScroll();
      }
    } else {
      fractionalScroll = 0;
    }
    previousFrame = timestamp;
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}
