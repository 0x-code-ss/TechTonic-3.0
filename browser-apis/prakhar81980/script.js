const textInput = document.getElementById("text-input");
const voiceSelect = document.getElementById("voice-select");
const rateSlider = document.getElementById("rate");
const pitchSlider = document.getElementById("pitch");
const rateValue = document.getElementById("rate-value");
const pitchValue = document.getElementById("pitch-value");
const speakBtn = document.getElementById("speak-btn");
const stopBtn = document.getElementById("stop-btn");
const statusText = document.getElementById("status");

const synth = window.speechSynthesis;
let voices = [];

function loadVoices() {
  voices = synth.getVoices();
  voiceSelect.innerHTML = "";

  if (voices.length === 0) {
    const option = document.createElement("option");
    option.textContent = "Default voice";
    voiceSelect.appendChild(option);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    if (voice.default) {
      option.selected = true;
    }
    voiceSelect.appendChild(option);
  });
}

if ("speechSynthesis" in window) {
  loadVoices();
  synth.onvoiceschanged = loadVoices;
} else {
  statusText.textContent = "Web Speech API is not supported in this browser.";
  speakBtn.disabled = true;
  stopBtn.disabled = true;
}

rateSlider.addEventListener("input", () => {
  rateValue.textContent = `${parseFloat(rateSlider.value).toFixed(1)}x`;
});

pitchSlider.addEventListener("input", () => {
  pitchValue.textContent = parseFloat(pitchSlider.value).toFixed(1);
});

speakBtn.addEventListener("click", () => {
  const text = textInput.value.trim();
  if (!text) {
    statusText.textContent = "Type something first.";
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedVoice = voices[voiceSelect.value];
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.rate = parseFloat(rateSlider.value);
  utterance.pitch = parseFloat(pitchSlider.value);

  utterance.onstart = () => {
    statusText.textContent = "Speaking...";
  };

  utterance.onend = () => {
    statusText.textContent = "Done";
  };

  utterance.onerror = () => {
    statusText.textContent = "Stopped";
  };

  synth.speak(utterance);
});

stopBtn.addEventListener("click", () => {
  synth.cancel();
  statusText.textContent = "Stopped";
});

window.addEventListener("beforeunload", () => {
  synth.cancel();
});
