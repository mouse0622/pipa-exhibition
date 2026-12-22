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
