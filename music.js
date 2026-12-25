const tracks = [...document.querySelectorAll(".opening-player audio, audio#music")];
const sidebar = document.querySelector("#play-music");
let music = tracks.find(track => track.closest("section")?.id === location.hash.slice(1)) || tracks[0];
function trackFor(control) {
  return control.closest(".opening-player")?.querySelector("audio") || music;
}
const players = document.querySelectorAll("#play-music, .listen");
const level = document.querySelector("#music-level");
const volumeText = document.querySelector("#level-text");
const musicError = document.querySelector("#music-error");

function updateVolume() {
  for (const track of tracks) track.volume = level.valueAsNumber / 100;
  volumeText.value = level.value + "%";
  level.setAttribute("aria-valuetext", volumeText.value);
}

function updatePlayback() {
  if (music.dataset.title) {
    sidebar.querySelector(".track-name").textContent = music.dataset.title;
    sidebar.setAttribute("aria-controls", music.id);
  }
  for (const button of players) {
    const track = trackFor(button);
    const action = track.paused ? "播放" : "暫停";
    button.classList.toggle("playing", !track.paused);
    button.setAttribute("aria-label", action + " " + button.textContent.trim());
    button.title = action;
  }
}

async function playMusic() {
  musicError.textContent = "";
  try {
    await music.play();
  } catch (error) {
    if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
      musicError.textContent = "無法播放，請重試";
    }
    updatePlayback();
  }
}

level.addEventListener("input", updateVolume);
for (const track of tracks) {
  track.addEventListener("playing", updatePlayback);
  track.addEventListener("pause", updatePlayback);
}
function toggleMusic(event) {
  const selected = trackFor(event.currentTarget);
  if (selected !== music) {
    music.pause();
    music = selected;
    updatePlayback();
    updateProgress();
  }
  if (music.paused) playMusic();
  else music.pause();
}
for (const button of players) button.addEventListener("click", toggleMusic);
updateVolume();
updatePlayback();
// 單曲展區保留原本的自動播放，多曲展區由觀眾選曲。
if (tracks.length === 1) playMusic();

const progressBars = Array.from(document.querySelectorAll(".seek"), bar => ({
  position: bar.querySelector("input"),
  elapsed: bar.querySelector(".elapsed"),
  total: bar.querySelector(".duration")
}));

function clock(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}
function updateProgress() {
  for (const {position, elapsed, total} of progressBars) {
    const track = trackFor(position);
    if (!Number.isFinite(track.duration) || track.duration <= 0) {
      position.disabled = true;
      position.value = 0;
      elapsed.textContent = "0:00";
      total.textContent = "–:––";
      position.removeAttribute("aria-valuetext");
      continue;
    }
    const time = clock(track.currentTime);
    const duration = clock(track.duration);
    position.disabled = false;
    position.max = Math.floor(track.duration);
    position.value = Math.floor(track.currentTime);
    elapsed.textContent = time;
    total.textContent = duration;
    position.setAttribute("aria-valuetext", time + " / " + duration);
  }
}
for (const {position} of progressBars) {
  position.addEventListener("input", () => {
    trackFor(position).currentTime = position.valueAsNumber;
    updateProgress();
  });
}
for (const event of ["loadedmetadata", "durationchange", "timeupdate", "seeked"]) {
  for (const track of tracks) track.addEventListener(event, updateProgress);
}
updateProgress();
