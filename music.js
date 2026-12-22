const music = document.querySelector("#music");
const playButton = document.querySelector("#play-music");
const level = document.querySelector("#music-level");
const volumeText = document.querySelector("#level-text");
const musicError = document.querySelector("#music-error");

function updateVolume() {
  music.volume = level.valueAsNumber / 100;
  volumeText.value = level.value + "%";
  level.setAttribute("aria-valuetext", volumeText.value);
}

function updatePlayback() {
  playButton.classList.toggle("playing", !music.paused);
  const action = music.paused ? "播放《思春》" : "暫停《思春》";
  playButton.setAttribute("aria-label", action);
  playButton.title = action;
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
playButton.addEventListener("click", () => {
  if (music.paused) playMusic();
  else music.pause();
});
updateVolume();
updatePlayback();
// 瀏覽器若限制有聲自動播放，觀眾可用側欄按鈕開始播放。
playMusic();
