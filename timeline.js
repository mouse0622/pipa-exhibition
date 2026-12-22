const links = [...document.querySelectorAll(".timeline a")];
const panels = [...document.querySelectorAll("[data-era]")];
let current;

function updateTimeline() {
  const line = innerHeight * .5;
  const active = panels.findLast(panel => panel.getBoundingClientRect().top <= line) || panels[0];
  if (active === current) return;
  current?.classList.remove("current");
  current = active;
  current.classList.add("current");
  for (const link of links) {
    if (link.hash === "#" + active.dataset.era) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function measureOpening() {
  const mast = panels[0].getBoundingClientRect().top + scrollY;
  document.documentElement.style.setProperty("--mast", mast + "px");
  updateTimeline();
}

window.addEventListener("pageshow", measureOpening);
window.addEventListener("scroll", updateTimeline, { passive:true });
window.addEventListener("resize", measureOpening);
measureOpening();

// 保留瀏覽器的滾輪位移，停止操作後才對齊最接近的時代。
// 若同一時代比視窗高，完整落在該時代內的任何位置都可停留。
const desktop = matchMedia("(pointer:fine)");
let settleTimer;
let animationFrame;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function cancelAlignment() {
  clearTimeout(settleTimer);
  cancelAnimationFrame(animationFrame);
}

// 以實際捲動位置為起點。每幀只套用本次位移，避免重複啟動瀏覽器的平滑捲動。
function glide(distance) {
  if (Math.abs(distance) < 1) return;
  const start = window.scrollY;
  const duration = reducedMotion.matches ? 220 : Math.min(820, 480 + Math.abs(distance) * .8);
  const begin = performance.now();
  function step(now) {
    const t = Math.max(0, Math.min(1, (now - begin) / duration));
    const progress = t * t * (3 - 2 * t);
    window.scrollTo({top:start + distance * progress, behavior:"instant"});
    if (t < 1) animationFrame = requestAnimationFrame(step);
  }
  animationFrame = requestAnimationFrame(step);
}
function settlePeriod() {
  if (!desktop.matches) return;
  const bar = parseFloat(getComputedStyle(panels[1]).scrollMarginTop);
  for (const panel of panels.slice(1)) {
    const boundary = panel.getBoundingClientRect().top;
    if (boundary <= bar || boundary >= innerHeight) continue;
    const target = boundary < (innerHeight + bar) / 2 ? bar : innerHeight;
    glide(boundary - target);
    break;
  }
}

window.addEventListener("wheel", event => {
  cancelAlignment();
  if (desktop.matches && !event.ctrlKey && !event.shiftKey &&
      Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    settleTimer = setTimeout(settlePeriod, 360);
  }
}, {passive:true});

for (const type of ["pointerdown", "keydown", "resize", "hashchange", "touchstart", "pagehide"]) {
  window.addEventListener(type, cancelAlignment);
}
