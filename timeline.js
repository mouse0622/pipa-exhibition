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

// 滾輪一次切換一頁。頁面高於視窗時，先保留原生捲動。
let lastTurn = 0;
let distance = 0;
let lastWheel = 0;
window.addEventListener("wheel", event => {
  if (!event.cancelable || event.ctrlKey || event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  const now = performance.now();
  const pause = now - lastWheel;
  lastWheel = now;
  if (lastTurn && (now - lastTurn < 650 || pause < 100)) {
    event.preventDefault();
    return;
  }
  lastTurn = 0;
  const direction = Math.sign(event.deltaY);
  const next = panels[panels.indexOf(current) + direction];
  if (!next) return;
  const rect = current.getBoundingClientRect();
  const bar = parseFloat(getComputedStyle(current).scrollMarginTop);
  if (direction > 0 ? rect.bottom > innerHeight + 2 : rect.top < bar - 2) return;
  event.preventDefault();
  if (pause > 180 || Math.sign(distance) !== direction) distance = 0;
  distance += event.deltaY * (event.deltaMode === 0 ? 1 : 40);
  if (Math.abs(distance) < 36) return;
  distance = 0;
  lastTurn = now;
  next.scrollIntoView({block:"start"});
}, {passive:false});
