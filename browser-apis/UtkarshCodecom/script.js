const textBox = document.getElementById("text");
const voiceSelect = document.getElementById("voice");
const pitchSlider = document.getElementById("pitch");
const rateSlider = document.getElementById("rate");
const pitchValue = document.getElementById("pitchValue");
const rateValue = document.getElementById("rateValue");
const speakButton = document.getElementById("speak");
const stopButton = document.getElementById("stop");
const statusText = document.getElementById("status");

let voices = [];
let current = null; // the utterance that is speaking right now

// Some browsers give an empty list at first and load voices later,
// so this runs once now and again on "voiceschanged".
function loadVoices() {
  voices = speechSynthesis.getVoices();
  if (voices.length === 0) return;

  const chosen = voiceSelect.value;
  voiceSelect.innerHTML = "";

  voices.forEach((voice, i) => {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = `${voice.name} (${voice.lang})`;
    if (voice.default) option.selected = true;
    voiceSelect.appendChild(option);
  });

  // keep the old choice if the list reloads
  if (chosen !== "" && voices[chosen]) voiceSelect.value = chosen;
  voiceSelect.disabled = false;
}

function speak() {
  const text = textBox.value.trim();
  if (text === "") {
    statusText.textContent = "Write something first";
    textBox.focus();
    return;
  }

  // stop anything still talking so clicks don't queue up
  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  current = utterance;
  utterance.voice = voices[voiceSelect.value] || null;
  utterance.pitch = Number(pitchSlider.value);
  utterance.rate = Number(rateSlider.value);

  utterance.onstart = () => {
    statusText.textContent = "Speaking...";
    speakButton.classList.add("on");
  };
  utterance.onend = () => {
    // an old utterance that was cut off should not overwrite the status
    if (utterance !== current) return;
    current = null;
    statusText.textContent = "Done";
    speakButton.classList.remove("on");
  };
  utterance.onerror = (event) => {
    // cancel() fires this with "interrupted" or "canceled" when we press
    // Stop or Speak again, which is not a real error
    if (event.error === "interrupted" || event.error === "canceled") return;
    if (utterance !== current) return;
    current = null;
    statusText.textContent = "Could not speak: " + event.error;
    speakButton.classList.remove("on");
  };

  speechSynthesis.speak(utterance);
}

function stop() {
  current = null;
  speechSynthesis.cancel();
  statusText.textContent = "Stopped";
  speakButton.classList.remove("on");
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.addEventListener("voiceschanged", loadVoices);

  pitchSlider.addEventListener("input", () => {
    pitchValue.textContent = Number(pitchSlider.value).toFixed(1);
  });
  rateSlider.addEventListener("input", () => {
    rateValue.textContent = Number(rateSlider.value).toFixed(1);
  });

  speakButton.addEventListener("click", speak);
  stopButton.addEventListener("click", stop);

  // Ctrl + Enter (or Cmd + Enter) also speaks
  textBox.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) speak();
  });
} else {
  document.getElementById("unsupported").hidden = false;
  speakButton.disabled = true;
  stopButton.disabled = true;
  statusText.textContent = "Speech is not available here";
}
