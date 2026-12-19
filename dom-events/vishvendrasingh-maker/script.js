// Key Inspector: listens globally for keydown/keyup on window.

const keycap = document.getElementById("keycap");
const keyLabel = document.getElementById("keyLabel");
const keyValue = document.getElementById("keyValue");
const codeValue = document.getElementById("codeValue");
const historyEl = document.getElementById("history");
const hint = document.getElementById("hint");

const MODIFIERS = ["Shift", "Control", "Alt", "Meta"];
const MAX_HISTORY = 5;
const history = [];

// Make invisible keys readable (" " would otherwise render blank).
function displayName(key) {
  if (key === " ") return "Space";
  if (key === "") return "(empty)";
  if (key === "Dead") return "Dead key";
  return key;
}

function updateModifiers(event) {
  const state = {
    Shift: event.shiftKey,
    Control: event.ctrlKey,
    Alt: event.altKey,
    Meta: event.metaKey,
  };
  MODIFIERS.forEach((name) => {
    document.getElementById(`mod-${name}`).classList.toggle("active", state[name]);
  });
}

function renderHistory() {
  historyEl.innerHTML = "";
  history.forEach((name) => {
    const li = document.createElement("li");
    li.textContent = name; // textContent, so no HTML injection
    historyEl.appendChild(li);
  });
}

function addToHistory(name) {
  history.unshift(name); // newest first
  if (history.length > MAX_HISTORY) history.pop();
  renderHistory();
}

window.addEventListener("keydown", (event) => {
  // Stop browser defaults (Space scrolls, Tab moves focus, etc.)
  // but keep shortcuts like F5, F12 and Ctrl/Cmd combos working.
  if (!event.ctrlKey && !event.metaKey && !event.altKey && !/^F\d+$/.test(event.key)) {
    event.preventDefault();
  }

  const name = displayName(event.key);
  keyLabel.textContent = name;
  keyValue.textContent = event.key === " " ? '" " (Space)' : event.key;
  codeValue.textContent = event.code || "(none)";
  hint.hidden = true;

  updateModifiers(event);
  keycap.classList.add("pressed");

  // event.repeat is true while a key is held; log it only once.
  if (!event.repeat) addToHistory(name);
});

window.addEventListener("keyup", (event) => {
  keycap.classList.remove("pressed");
  updateModifiers(event);
});

// If the tab loses focus mid-press, keyup never fires, so reset the UI.
window.addEventListener("blur", () => {
  keycap.classList.remove("pressed");
  MODIFIERS.forEach((name) =>
    document.getElementById(`mod-${name}`).classList.remove("active")
  );
});
