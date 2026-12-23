const music = document.querySelector("#music");
const players = document.querySelectorAll("#play-music, .listen");
const level = document.querySelector("#music-level");
const volumeText = document.querySelector("#level-text");
const musicError = document.querySelector("#music-error");

function updateVolume() {
  music.volume = level.valueAsNumber / 100;
  volumeText.value = level.value + "%";
  level.setAttribute("aria-valuetext", volumeText.value);
}

function updatePlayback() {
  for (const button of players) {
    const action = music.paused ? "播放" : "暫停";
    button.classList.toggle("playing", !music.paused);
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
music.addEventListener("playing", updatePlayback);
music.addEventListener("pause", updatePlayback);
function toggleMusic() {
  if (music.paused) playMusic();
  else music.pause();
}
for (const button of players) button.addEventListener("click", toggleMusic);
updateVolume();
updatePlayback();
// 瀏覽器若限制有聲自動播放，觀眾可用簡介或側欄按鈕開始播放。
playMusic();

const position = document.querySelector("#position");
const elapsed = document.querySelector(".elapsed");
const total = document.querySelector(".duration");
function clock(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}
function updateProgress() {
  if (!Number.isFinite(music.duration) || music.duration <= 0) return;
  position.disabled = false;
  position.max = Math.floor(music.duration);
  position.value = Math.floor(music.currentTime);
  elapsed.textContent = clock(music.currentTime);
  total.textContent = clock(music.duration);
  position.setAttribute("aria-valuetext", elapsed.textContent + " / " + total.textContent);
}
position.addEventListener("input", () => {
  music.currentTime = position.valueAsNumber;
  updateProgress();
});
for (const event of ["loadedmetadata", "durationchange", "timeupdate", "seeked"]) {
  music.addEventListener(event, updateProgress);
}
updateProgress();
