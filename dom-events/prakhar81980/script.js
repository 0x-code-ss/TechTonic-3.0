const keycap = document.getElementById("keycap");
const keyVal = document.getElementById("key-val");
const codeVal = document.getElementById("code-val");
const historyStrip = document.getElementById("history-strip");

const modShift = document.getElementById("mod-shift");
const modCtrl = document.getElementById("mod-ctrl");
const modAlt = document.getElementById("mod-alt");
const modMeta = document.getElementById("mod-meta");

const recentKeys = [];

function formatKey(key) {
  if (key === " ") return "Space";
  return key;
}

function updateModifiers(e) {
  modShift.classList.toggle("active", e.shiftKey);
  modCtrl.classList.toggle("active", e.ctrlKey);
  modAlt.classList.toggle("active", e.altKey);
  modMeta.classList.toggle("active", e.metaKey);
}

function clearModifiers() {
  modShift.classList.remove("active");
  modCtrl.classList.remove("active");
  modAlt.classList.remove("active");
  modMeta.classList.remove("active");
}

function renderHistory() {
  historyStrip.innerHTML = "";
  recentKeys.forEach((k) => {
    const item = document.createElement("span");
    item.className = "history-item";
    item.textContent = k;
    historyStrip.appendChild(item);
  });
}

window.addEventListener("keydown", (e) => {
  if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
  }

  const label = formatKey(e.key);
  keycap.textContent = label;
  keycap.classList.add("pressed");

  keyVal.textContent = label;
  codeVal.textContent = e.code || "—";

  updateModifiers(e);

  if (!e.repeat) {
    recentKeys.unshift(label);
    if (recentKeys.length > 5) {
      recentKeys.pop();
    }
    renderHistory();
  }
});

window.addEventListener("keyup", (e) => {
  keycap.classList.remove("pressed");
  updateModifiers(e);
});

window.addEventListener("blur", () => {
  keycap.classList.remove("pressed");
  clearModifiers();
});
