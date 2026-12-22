const timeline = document.querySelector(".timeline");
const links = [...timeline.querySelectorAll("a")];
const panels = [...document.querySelectorAll("[data-era]")];
const preview = panels[0].classList.contains("coming");

function updateTimeline() {
  let active = panels[0];
  if (preview) {
    active = panels.find(panel => "#" + panel.id === location.hash) || active;
    panels.forEach(panel => panel.hidden = panel !== active);
  } else {
    // The work crossing the reading line determines the highlighted period.
    for (const panel of panels) {
      if (panel.getBoundingClientRect().top <= Math.min(innerHeight * 0.42, 320)) active = panel;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = panels.at(-1);
  }
  for (const link of links) {
    if (link.hash === "#" + active.dataset.era) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

window.addEventListener("hashchange", updateTimeline);
window.addEventListener("pageshow", updateTimeline);
if (!preview) {
  window.addEventListener("scroll", updateTimeline, {passive:true});
  window.addEventListener("resize", updateTimeline);
}
updateTimeline();
