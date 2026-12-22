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
function settlePeriod() {
  if (!desktop.matches) return;
  const bar = parseFloat(getComputedStyle(panels[1]).scrollMarginTop);
  for (const panel of panels.slice(1)) {
    const boundary = panel.getBoundingClientRect().top;
    if (boundary <= bar || boundary >= innerHeight) continue;
    const target = boundary < (innerHeight + bar) / 2 ? bar : innerHeight;
    window.scrollBy({top:boundary - target, behavior:"auto"});
    break;
  }
}

window.addEventListener("wheel", event => {
  clearTimeout(settleTimer);
  if (desktop.matches && !event.ctrlKey && !event.shiftKey &&
      Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    settleTimer = setTimeout(settlePeriod, 360);
  }
}, {passive:true});

for (const type of ["pointerdown", "keydown", "resize", "hashchange"]) {
  window.addEventListener(type, () => clearTimeout(settleTimer));
}
