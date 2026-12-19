// Voice Studio: Web Speech API (speechSynthesis + SpeechSynthesisUtterance)

const textEl = document.getElementById("text");
const charCount = document.getElementById("charCount");
const voiceSelect = document.getElementById("voice");
const pitchEl = document.getElementById("pitch");
const rateEl = document.getElementById("rate");
const volumeEl = document.getElementById("volume");
const pitchOut = document.getElementById("pitchOut");
const rateOut = document.getElementById("rateOut");
const volumeOut = document.getElementById("volumeOut");
const speakBtn = document.getElementById("speak");
const pauseBtn = document.getElementById("pause");
const stopBtn = document.getElementById("stop");
const resetBtn = document.getElementById("reset");
const statusEl = document.getElementById("status");
const unsupportedEl = document.getElementById("unsupported");

const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

let voices = [];

function setStatus(message, className = "") {
  statusEl.textContent = message;
  statusEl.className = "status " + className;
}

// ---- Voices -------------------------------------------------------------
// Voices load asynchronously in most browsers, so getVoices() can be empty
// on first call. We fill the list now and again when "voiceschanged" fires.
function populateVoices() {
  voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return;

  const previous = voiceSelect.value; // keep the user's choice on refresh
  voiceSelect.innerHTML = "";

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " - default" : ""}`;
    voiceSelect.appendChild(option);
  });

  if (previous && voiceSelect.querySelector(`option[value="${previous}"]`)) {
    voiceSelect.value = previous;
  } else {
    const defaultIndex = voices.findIndex((v) => v.default);
    voiceSelect.value = String(defaultIndex >= 0 ? defaultIndex : 0);
  }
  voiceSelect.disabled = false;
}

// ---- Controls -----------------------------------------------------------
function updateReadouts() {
  pitchOut.textContent = Number(pitchEl.value).toFixed(1);
  rateOut.textContent = Number(rateEl.value).toFixed(1);
  volumeOut.textContent = Number(volumeEl.value).toFixed(1);
}

function updateCount() {
  charCount.textContent = textEl.value.length;
}

function speak() {
  const text = textEl.value.trim();
  if (!text) {
    setStatus("Type something first");
    textEl.focus();
    return;
  }

  window.speechSynthesis.cancel(); // clear anything already queued

  const utterance = new SpeechSynthesisUtterance(text);
  const chosen = voices[Number(voiceSelect.value)];
  if (chosen) {
    utterance.voice = chosen;
    utterance.lang = chosen.lang;
  }
  utterance.pitch = Number(pitchEl.value);
  utterance.rate = Number(rateEl.value);
  utterance.volume = Number(volumeEl.value);

  utterance.onstart = () => {
    setStatus("Speaking...", "speaking");
    pauseBtn.textContent = "Pause";
  };
  utterance.onend = () => {
    setStatus("Finished");
    pauseBtn.textContent = "Pause";
  };
  utterance.onerror = (e) => {
    // "canceled"/"interrupted" are normal when Stop or a new Speak is pressed.
    if (e.error === "canceled" || e.error === "interrupted") return;
    setStatus("Speech error: " + e.error);
  };

  window.speechSynthesis.speak(utterance);
}

function togglePause() {
  const synth = window.speechSynthesis;
  if (synth.speaking && !synth.paused) {
    synth.pause();
    pauseBtn.textContent = "Resume";
    setStatus("Paused", "paused");
  } else if (synth.paused) {
    synth.resume();
    pauseBtn.textContent = "Pause";
    setStatus("Speaking...", "speaking");
  }
}

function stop() {
  window.speechSynthesis.cancel();
  pauseBtn.textContent = "Pause";
  setStatus("Stopped");
}

function resetSliders() {
  pitchEl.value = 1;
  rateEl.value = 1;
  volumeEl.value = 1;
  updateReadouts();
}

// ---- Init ---------------------------------------------------------------
if (!supported) {
  unsupportedEl.hidden = false;
  [textEl, voiceSelect, pitchEl, rateEl, volumeEl, speakBtn, pauseBtn, stopBtn, resetBtn]
    .forEach((el) => (el.disabled = true));
  setStatus("Not supported");
} else {
  populateVoices();
  window.speechSynthesis.onvoiceschanged = populateVoices;

  [pitchEl, rateEl, volumeEl].forEach((el) => el.addEventListener("input", updateReadouts));
  textEl.addEventListener("input", updateCount);
  speakBtn.addEventListener("click", speak);
  pauseBtn.addEventListener("click", togglePause);
  stopBtn.addEventListener("click", stop);
  resetBtn.addEventListener("click", resetSliders);

  // Speech keeps going after a page refresh in some browsers; stop it.
  window.addEventListener("beforeunload", () => window.speechSynthesis.cancel());

  updateReadouts();
  updateCount();
}
