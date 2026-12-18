const synth = window.speechSynthesis;
const textInput = document.getElementById("text-input");
const voiceSelect = document.getElementById("voice-select");
const rateSlider = document.getElementById("rate-slider");
const pitchSlider = document.getElementById("pitch-slider");
const rateValue = document.getElementById("rate-value");
const pitchValue = document.getElementById("pitch-value");
const speakBtn = document.getElementById("speak-btn");
const stopBtn = document.getElementById("stop-btn");
const statusText = document.getElementById("status");

let voices = [];

function populateVoices() {
  voices = synth.getVoices();
  voiceSelect.innerHTML = "";

  if (!voices.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Default system voice";
    voiceSelect.appendChild(option);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " — Default" : ""}`;
    voiceSelect.appendChild(option);
  });
}

populateVoices();
if ("onvoiceschanged" in synth) {
  synth.onvoiceschanged = populateVoices;
}

rateSlider.addEventListener("input", () => {
  rateValue.textContent = Number(rateSlider.value).toFixed(1);
});

pitchSlider.addEventListener("input", () => {
  pitchValue.textContent = Number(pitchSlider.value).toFixed(1);
});

speakBtn.addEventListener("click", () => {
  const text = textInput.value.trim();
  if (!text) {
    statusText.textContent = "Please type some text first.";
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedVoice = voices[Number(voiceSelect.value)];
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.rate = Number(rateSlider.value);
  utterance.pitch = Number(pitchSlider.value);

  utterance.onstart = () => {
    statusText.textContent = "Speaking...";
  };
  utterance.onend = () => {
    statusText.textContent = "Finished speaking.";
  };
  utterance.onerror = (event) => {
    if (event.error === 'canceled' || event.error === 'interrupted') {
      return;
    }
    statusText.textContent = `Error: ${event.error}`;
  };

  synth.speak(utterance);
});

stopBtn.addEventListener("click", () => {
  synth.cancel();
  statusText.textContent = "Stopped.";
});
