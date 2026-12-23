const viewer = document.createElement("dialog");
viewer.className = "photo-viewer";
viewer.setAttribute("aria-labelledby", "photo-title");
viewer.innerHTML = `
  <div class="viewer-head">
    <h2 id="photo-title"></h2>
    <button type="button" class="close-photo" autofocus aria-label="關閉圖片">×</button>
  </div>
  <div class="photo-stage"><img alt=""></div>
  <div class="viewer-tools">
    <button type="button" class="zoom-photo">放大細節</button>
  </div>`;
document.body.append(viewer);
const stage = viewer.querySelector(".photo-stage");
const large = stage.querySelector("img");
const zoom = viewer.querySelector(".zoom-photo");
const tools = viewer.querySelector(".viewer-tools");
let activeGallery;

function setZoom(on) {
  stage.classList.toggle("zoomed", on);
  zoom.textContent = on ? "顯示全圖" : "放大細節";
  stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
  stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
}
function toggleZoom() {
  setZoom(!stage.classList.contains("zoomed"));
}
large.addEventListener("click", toggleZoom);
zoom.addEventListener("click", toggleZoom);
viewer.querySelector(".close-photo").onclick = () => viewer.close();
viewer.addEventListener("click", event => {
  if (event.target === stage) viewer.close();
});
viewer.addEventListener("wheel", event => event.stopPropagation(), {passive:true});
viewer.addEventListener("close", () => {
  activeGallery.restore();
  activeGallery = null;
});
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    activeGallery.move(event.key === "ArrowRight" ? 1 : -1);
  }
});

function swipe(element, move) {
  let start;
  element.addEventListener("touchstart", event => {
    start = event.touches.length === 1 && !element.classList.contains("zoomed")
      ? event.touches[0] : null;
  }, {passive:true});
  element.addEventListener("touchcancel", () => start = null);
  element.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    if (event.cancelable) event.preventDefault();
    move(dx < 0 ? 1 : -1);
  });
}
swipe(stage, delta => activeGallery.move(delta));

for (const art of document.querySelectorAll(".art")) {
  const photos = [...art.querySelectorAll(":scope > a")];
  const article = art.closest("article");
  const title = article.querySelector("h3").textContent.replace(/^主展品/, "");
  let current = 0;
  const row = document.createElement("div");
  const controls = document.createElement("div");
  const buttons = [];
  function show(index) {
    current = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      photo.hidden = i !== current;
      buttons[i]?.setAttribute("aria-pressed", String(i === current));
    });
    if (activeGallery === gallery) {
      large.src = photos[current].href;
      large.alt = photos[current].querySelector("img").alt;
      setZoom(false);
    }
  }
  const gallery = {
    move(delta) { if (photos.length > 1) show(current + delta); },
    restore() {
      if (buttons.length) row.append(controls);
      photos[current].focus({preventScroll:true});
    }
  };
  if (photos.length > 1) {
    const era = article.querySelector(".era");
    row.className = "photo-row";
    controls.className = "photo-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", title + "照片");
    era.before(row);
    row.append(era, controls);
    art.classList.add("has-views");
    photos.forEach((photo, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = photo.dataset.view || String(i + 1);
      button.onclick = () => show(i);
      controls.append(button);
      buttons.push(button);
    });
    row.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      gallery.move(event.key === "ArrowRight" ? 1 : -1);
      buttons[current].focus({preventScroll:true});
    });
    swipe(art, gallery.move);
  }
  photos.forEach((photo, i) => {
    photo.setAttribute("aria-haspopup", "dialog");
    photo.setAttribute("aria-label", "放大查看，" + photo.querySelector("img").alt);
    photo.addEventListener("click", event => {
      event.preventDefault();
      activeGallery = gallery;
      viewer.querySelector("h2").textContent = title;
      if (buttons.length) tools.prepend(controls);
      show(i);
      viewer.showModal();
    });
  });
  show(0);
}
