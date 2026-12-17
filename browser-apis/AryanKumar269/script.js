const synth = window.speechSynthesis;

const textInput = document.getElementById("text-input");
const voiceSelect = document.getElementById("voice-select");
const rateInput = document.getElementById("rate");
const pitchInput = document.getElementById("pitch");
const rateValue = document.getElementById("rate-value");
const pitchValue = document.getElementById("pitch-value");
const speakBtn = document.getElementById("speak-btn");
const pauseBtn = document.getElementById("pause-btn");
const stopBtn = document.getElementById("stop-btn");
const statusEl = document.getElementById("status");

let voices = [];

function populateVoices() {
  voices = synth.getVoices();
  voiceSelect.innerHTML = "";

  if (voices.length === 0) {
    const option = document.createElement("option");
    option.textContent = "No voices available";
    option.value = "";
    voiceSelect.appendChild(option);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " — Default" : ""}`;
    option.value = index;
    voiceSelect.appendChild(option);
  });
}

if (!("speechSynthesis" in window)) {
  statusEl.textContent = "Sorry, your browser does not support the Web Speech API.";
  speakBtn.disabled = true;
  pauseBtn.disabled = true;
  stopBtn.disabled = true;
} else {
  populateVoices();
  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = populateVoices;
  }
}

rateInput.addEventListener("input", () => {
  rateValue.textContent = Number(rateInput.value).toFixed(1);
});

pitchInput.addEventListener("input", () => {
  pitchValue.textContent = Number(pitchInput.value).toFixed(1);
});

function speak() {
  const text = textInput.value.trim();
  if (!text) {
    statusEl.textContent = "Please enter some text first.";
    return;
  }

  if (synth.speaking) {
    synth.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedIndex = voiceSelect.value;

  if (selectedIndex !== "" && voices[selectedIndex]) {
    utterance.voice = voices[selectedIndex];
  }

  utterance.rate = Number(rateInput.value);
  utterance.pitch = Number(pitchInput.value);

  utterance.onstart = () => {
    statusEl.textContent = "Speaking...";
    pauseBtn.textContent = "Pause";
  };

  utterance.onend = () => {
    statusEl.textContent = "Finished speaking.";
    pauseBtn.textContent = "Pause";
  };

  utterance.onerror = (event) => {
    if (event.error !== "interrupted") {
      statusEl.textContent = `Error: ${event.error}`;
    }
    pauseBtn.textContent = "Pause";
  };

  synth.speak(utterance);
}

speakBtn.addEventListener("click", speak);

pauseBtn.addEventListener("click", () => {
  if (!synth.speaking) return;

  if (synth.paused) {
    synth.resume();
    pauseBtn.textContent = "Pause";
    statusEl.textContent = "Resumed.";
  } else {
    synth.pause();
    pauseBtn.textContent = "Resume";
    statusEl.textContent = "Paused.";
  }
});

stopBtn.addEventListener("click", () => {
  if (synth.speaking || synth.paused) {
    synth.cancel();
    statusEl.textContent = "Stopped.";
    pauseBtn.textContent = "Pause";
  }
});