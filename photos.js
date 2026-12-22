// 保留原圖連結，只有多張圖的展品需要切換按鈕。
for (const art of document.querySelectorAll(".art")) {
  const photos = [...art.querySelectorAll(":scope > a")];
  if (photos.length < 2) continue;
  const article = art.closest("article");
  const era = article.querySelector(".era");
  const row = document.createElement("div");
  row.className = "photo-row";
  const controls = document.createElement("div");
  controls.className = "photo-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", article.querySelector("h3").textContent + "照片");
  era.before(row);
  row.append(era, controls);
  art.classList.add("has-views");

  let current = 0;
  const buttons = photos.map((photo, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = photo.dataset.view || String(i + 1);
    button.addEventListener("click", () => show(i));
    controls.append(button);
    return button;
  });

  function show(index) {
    current = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      photo.hidden = i !== current;
      buttons[i].setAttribute("aria-pressed", String(i === current));
    });
  }
  show(0);

  controls.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowRight" ? 1 : -1));
    buttons[current].focus({preventScroll:true});
  });

  let start;
  art.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  art.addEventListener("touchcancel", () => start = null);
  art.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    if (event.cancelable) event.preventDefault();
    show(current + (dx < 0 ? 1 : -1));
  });
}
