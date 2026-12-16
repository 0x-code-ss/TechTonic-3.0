/* WD-03 — Keyboard Event Visualizer | Premium Professional Edition
 * Author: yugkartik007
 * Glassmorphism + Realistic 3D Keycaps + Micro-interactions + Polish
 */

(function () {
  'use strict';

  // ── DOM ELEMENTS ────────────────────────────────────────
  const keyDisplay = document.getElementById('key-display');
  const keyValueEl = document.getElementById('key-value');
  const codeValueEl = document.getElementById('code-value');
  const whichValueEl = document.getElementById('which-value');
  const locationValueEl = document.getElementById('location-value');
  const keycap3dEl = document.getElementById('keycap-3d');
  const keycapTextEl = document.getElementById('keycap-text');
  const keyMetaEl = document.getElementById('key-meta');
  const metaRepeatEl = document.getElementById('meta-repeat');
  const metaTimeEl = document.getElementById('meta-time');
  const metaComposeEl = document.getElementById('meta-compose');
  const modifiersGrid = document.getElementById('modifiers-grid');
  const modSummaryEl = document.getElementById('mod-summary');
  const historyList = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history');
  const keyCountEl = document.getElementById('key-count');
  const keyboardMap = document.getElementById('keyboard-map');

  // ── STATE ───────────────────────────────────────────────
  const activeModifiers = new Map();
  const history = [];
  const MAX_HISTORY = 10;
  let keyPressCount = 0;
  const pressedKeycaps = new Set();

  // ── KEYBOARD LAYOUT DATA ────────────────────────────────
  const KEYBOARD_LAYOUT = [
    // Row 1: Function keys
    [
      { code: 'Escape', label: 'Esc', wide: false },
      { empty: true, wide: 0.5 },
      { code: 'F1', label: 'F1', wide: false },
      { code: 'F2', label: 'F2', wide: false },
      { code: 'F3', label: 'F3', wide: false },
      { code: 'F4', label: 'F4', wide: false },
      { empty: true, wide: 0.5 },
      { code: 'F5', label: 'F5', wide: false },
      { code: 'F6', label: 'F6', wide: false },
      { code: 'F7', label: 'F7', wide: false },
      { code: 'F8', label: 'F8', wide: false },
      { empty: true, wide: 0.5 },
      { code: 'F9', label: 'F9', wide: false },
      { code: 'F10', label: 'F10', wide: false },
      { code: 'F11', label: 'F11', wide: false },
      { code: 'F12', label: 'F12', wide: false },
      { empty: true, wide: 0.5 },
      { code: 'PrintScreen', label: 'PrtSc', wide: false },
      { code: 'ScrollLock', label: 'ScrlLk', wide: false },
      { code: 'Pause', label: 'Pause', wide: false },
    ],
    // Row 2: Numbers
    [
      { code: 'Backquote', label: '`', wide: false, shiftLabel: '~' },
      { code: 'Digit1', label: '1', wide: false, shiftLabel: '!' },
      { code: 'Digit2', label: '2', wide: false, shiftLabel: '@' },
      { code: 'Digit3', label: '3', wide: false, shiftLabel: '#' },
      { code: 'Digit4', label: '4', wide: false, shiftLabel: '$' },
      { code: 'Digit5', label: '5', wide: false, shiftLabel: '%' },
      { code: 'Digit6', label: '6', wide: false, shiftLabel: '^' },
      { code: 'Digit7', label: '7', wide: false, shiftLabel: '&' },
      { code: 'Digit8', label: '8', wide: false, shiftLabel: '*' },
      { code: 'Digit9', label: '9', wide: false, shiftLabel: '(' },
      { code: 'Digit0', label: '0', wide: false, shiftLabel: ')' },
      { code: 'Minus', label: '-', wide: false, shiftLabel: '_' },
      { code: 'Equal', label: '=', wide: false, shiftLabel: '+' },
      { code: 'Backspace', label: 'Backspace', wide: 2 },
    ],
    // Row 3: Tab row
    [
      { code: 'Tab', label: 'Tab', wide: 1.5 },
      { code: 'KeyQ', label: 'Q', wide: false },
      { code: 'KeyW', label: 'W', wide: false },
      { code: 'KeyE', label: 'E', wide: false },
      { code: 'KeyR', label: 'R', wide: false },
      { code: 'KeyT', label: 'T', wide: false },
      { code: 'KeyY', label: 'Y', wide: false },
      { code: 'KeyU', label: 'U', wide: false },
      { code: 'KeyI', label: 'I', wide: false },
      { code: 'KeyO', label: 'O', wide: false },
      { code: 'KeyP', label: 'P', wide: false },
      { code: 'BracketLeft', label: '[', wide: false, shiftLabel: '{' },
      { code: 'BracketRight', label: ']', wide: false, shiftLabel: '}' },
      { code: 'Backslash', label: '\\', wide: 1.5, shiftLabel: '|' },
    ],
    // Row 4: CapsLock row
    [
      { code: 'CapsLock', label: 'Caps', wide: 1.75, isMod: true },
      { code: 'KeyA', label: 'A', wide: false },
      { code: 'KeyS', label: 'S', wide: false },
      { code: 'KeyD', label: 'D', wide: false },
      { code: 'KeyF', label: 'F', wide: false },
      { code: 'KeyG', label: 'G', wide: false },
      { code: 'KeyH', label: 'H', wide: false },
      { code: 'KeyJ', label: 'J', wide: false },
      { code: 'KeyK', label: 'K', wide: false },
      { code: 'KeyL', label: 'L', wide: false },
      { code: 'Semicolon', label: ';', wide: false, shiftLabel: ':' },
      { code: 'Quote', label: "'", wide: false, shiftLabel: '"' },
      { code: 'Enter', label: 'Enter', wide: 2.25 },
    ],
    // Row 5: Shift row
    [
      { code: 'ShiftLeft', label: 'Shift', wide: 2.25, isMod: true },
      { code: 'KeyZ', label: 'Z', wide: false },
      { code: 'KeyX', label: 'X', wide: false },
      { code: 'KeyC', label: 'C', wide: false },
      { code: 'KeyV', label: 'V', wide: false },
      { code: 'KeyB', label: 'B', wide: false },
      { code: 'KeyN', label: 'N', wide: false },
      { code: 'KeyM', label: 'M', wide: false },
      { code: 'Comma', label: ',', wide: false, shiftLabel: '<' },
      { code: 'Period', label: '.', wide: false, shiftLabel: '>' },
      { code: 'Slash', label: '/', wide: false, shiftLabel: '?' },
      { code: 'ShiftRight', label: 'Shift', wide: 2.75, isMod: true },
    ],
    // Row 6: Bottom row
    [
      { code: 'ControlLeft', label: 'Ctrl', wide: 1.25, isMod: true },
      { code: 'MetaLeft', label: 'Win', wide: 1.25, isMod: true },
      { code: 'AltLeft', label: 'Alt', wide: 1.25, isMod: true },
      { code: 'Space', label: 'Space', wide: 6.25 },
      { code: 'AltRight', label: 'Alt', wide: 1.25, isMod: true },
      { code: 'MetaRight', label: 'Win', wide: 1.25, isMod: true },
      { code: 'ControlRight', label: 'Ctrl', wide: 1.25, isMod: true },
      { empty: true, wide: 0.5 },
    ],
  ];

  const keyMapElements = new Map();

  // ── FORMATTERS ──────────────────────────────────────────
  function formatKey(key) {
    if (key === ' ') return 'Space';
    const special = {
      Escape: 'Escape', Enter: 'Enter', Tab: 'Tab', Backspace: 'Backspace',
      Delete: 'Delete', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
      CapsLock: 'CapsLock', ContextMenu: 'Menu', PrintScreen: 'PrtSc',
      ScrollLock: 'ScrlLk', Pause: 'Pause', Insert: 'Ins', Home: 'Home',
      End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', NumLock: 'NumLk',
      Control: 'Ctrl', Meta: 'Win', Alt: 'Alt', Shift: 'Shift',
      Space: 'Space',
    };
    return special[key] || (key.length === 1 ? key.toUpperCase() : key);
  }

  function formatCode(code) { return code; }

  function formatLocation(location) {
    const loc = { 0: 'Standard', 1: 'Left', 2: 'Right', 3: 'Numpad' };
    return loc[location] || 'Standard';
  }

  function formatTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString(undefined, { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 });
  }

  // ── KEYBOARD MAP RENDERING ──────────────────────────────
  function renderKeyboardMap() {
    keyboardMap.innerHTML = '';
    KEYBOARD_LAYOUT.forEach((row) => {
      row.forEach((key) => {
        if (key.empty) {
          const spacer = document.createElement('div');
          spacer.className = 'kb-key empty';
          // Map to 60-column system
          const wideMap = {
            0.5: 2,
            1.25: 5,
            1.5: 6,
            1.75: 7,
            2: 8,
            2.25: 9,
            2.75: 11,
            6.25: 25,
          };
          const cols = wideMap[key.wide] || (key.wide * 4) || 4;
          spacer.style.gridColumn = `span ${cols}`;
          keyboardMap.appendChild(spacer);
          return;
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kb-key';
        if (key.isMod) btn.classList.add('mod');
        btn.dataset.code = key.code;
        btn.setAttribute('aria-label', key.label || key.code);
        if (key.wide !== false) {
          // Map to 60-column system: 1u = 4 cols
          const wideMap = {
            0.5: 2,    // 0.5u
            1.25: 5,   // 1.25u
            1.5: 6,    // 1.5u
            1.75: 7,   // 1.75u
            2: 8,      // 2u
            2.25: 9,   // 2.25u
            2.75: 11,  // 2.75u
            6.25: 25,  // 6.25u (spacebar)
          };
          const cols = wideMap[key.wide] || (key.wide * 4);
          btn.classList.add(`wide-${cols}`);
        }

        const label = document.createElement('span');
        label.className = 'kb-label';
        label.textContent = key.label || key.code.replace('Key', '').replace('Digit', '');
        btn.appendChild(label);

        if (key.shiftLabel) {
          const shiftLabel = document.createElement('span');
          shiftLabel.className = 'kb-shift-label';
          shiftLabel.textContent = key.shiftLabel;
          shiftLabel.style.fontSize = '0.5rem';
          shiftLabel.style.opacity = '0.4';
          shiftLabel.style.position = 'absolute';
          shiftLabel.style.top = '2px';
          shiftLabel.style.right = '2px';
          btn.appendChild(shiftLabel);
        }

        btn.addEventListener('click', () => simulateKeyPress(key.code));
        keyboardMap.appendChild(btn);
        keyMapElements.set(key.code, { element: btn });
      });
    });
  }

  function simulateKeyPress(code) {
    const event = new KeyboardEvent('keydown', { code, bubbles: true });
    window.dispatchEvent(event);
  }

  // ── MODIFIER TRACKING ───────────────────────────────────
  function updateModifier(code, pressed) {
    const existing = activeModifiers.get(code);
    if (pressed) {
      if (!existing) {
        const el = modifiersGrid.querySelector(`[data-code="${code}"]`);
        if (el) {
          activeModifiers.set(code, { pressed: true, element: el });
          el.classList.add('active');
          el.setAttribute('aria-pressed', 'true');
          // Also update keyboard map
          const mapEl = keyMapElements.get(code);
          if (mapEl) mapEl.element.classList.add('active');
        }
      }
    } else {
      if (existing) {
        activeModifiers.delete(code);
        existing.element.classList.remove('active');
        existing.element.setAttribute('aria-pressed', 'false');
        // Also update keyboard map
        const mapEl = keyMapElements.get(code);
        if (mapEl) mapEl.element.classList.remove('active');
      }
    }
    updateModSummary();
    updateKeyCount();
  }

  function updateCapsLock(locked) {
    const el = modifiersGrid.querySelector('[data-code="CapsLock"]');
    const mapEl = keyMapElements.get('CapsLock');
    if (el) {
      if (locked) {
        el.classList.add('locked');
        el.setAttribute('aria-pressed', 'true');
      } else {
        el.classList.remove('locked');
        el.setAttribute('aria-pressed', 'false');
      }
    }
    if (mapEl) {
      if (locked) mapEl.element.classList.add('locked');
      else mapEl.element.classList.remove('locked');
    }
  }

  function updateModSummary() {
    if (modSummaryEl) {
      const count = activeModifiers.size;
      modSummaryEl.querySelector('.mod-count').textContent = count;
    }
  }

  // ── KEY DISPLAY UPDATE ──────────────────────────────────
  function updateKeyDisplay(e) {
    const displayKey = formatKey(e.key);
    const displayCode = formatCode(e.code);
    const displayWhich = e.which || e.keyCode || '—';
    const displayLocation = formatLocation(e.location);

    // Update key value with animation
    keyValueEl.textContent = displayKey;
    keyValueEl.classList.add('pressed');
    keyValueEl.removeAttribute('data-placeholder');

    codeValueEl.textContent = displayCode;
    whichValueEl.textContent = displayWhich;
    locationValueEl.textContent = displayLocation;

    // 3D Keycap visual
    if (keycapTextEl) {
      keycapTextEl.textContent = displayKey.length > 3 ? displayKey.slice(0, 3) : displayKey;
    }
    keycap3dEl?.classList.add('pressed');

    // Meta info
    metaRepeatEl.textContent = e.repeat ? 'true' : 'false';
    metaTimeEl.textContent = formatTime(e.timeStamp);
    metaComposeEl.textContent = e.isComposing ? 'true' : 'false';
    keyMetaEl.hidden = false;

    // Clear pressed states after animation
    setTimeout(() => {
      keyValueEl.classList.remove('pressed');
      keycap3dEl?.classList.remove('pressed');
    }, 250);

    // Keyboard map visual
    const mapEl = keyMapElements.get(e.code);
    if (mapEl) {
      mapEl.element.classList.add('active');
      pressedKeycaps.add(e.code);
      setTimeout(() => {
        mapEl.element.classList.remove('active');
        pressedKeycaps.delete(e.code);
      }, 200);
    }
  }

  // ── HISTORY ─────────────────────────────────────────────
  function addToHistory(e) {
    const displayKey = formatKey(e.key);
    const time = formatTime(e.timeStamp);

    const empty = historyList.querySelector('.history-empty');
    if (empty) empty.remove();

    const item = document.createElement('div');
    item.className = 'history-item animate-in';
    item.innerHTML = `
      <span class="history-key">${displayKey}</span>
      <span class="history-time">${time}</span>
    `;
    historyList.insertBefore(item, historyList.firstChild);

    while (historyList.children.length > MAX_HISTORY) {
      historyList.removeChild(historyList.lastChild);
    }
  }

  function clearHistory() {
    historyList.innerHTML = `
      <div class="history-empty">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h12M6 12h10M6 16h8"/></svg>
        <span>Press keys to see history…</span>
      </div>
    `;
  }

  // ── KEY COUNT ───────────────────────────────────────────
  function updateKeyCount() {
    keyPressCount++;
    const count = activeModifiers.size > 0 ? `${activeModifiers.size} active` : '';
    keyCountEl.querySelector('span:last-child').textContent = `${keyPressCount} key${keyPressCount !== 1 ? 's' : ''} pressed`;
  }

  // ── EVENT HANDLERS ──────────────────────────────────────
  function onKeyDown(e) {
    // Modifier keys
    const modifierCodes = ['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'];
    if (modifierCodes.includes(e.code)) {
      updateModifier(e.code, true);
    }

    // CapsLock toggle
    if (e.code === 'CapsLock') {
      const isLocked = e.getModifierState('CapsLock');
      updateCapsLock(isLocked);
    }

    updateKeyDisplay(e);
    addToHistory(e);
    updateKeyCount();
  }

  function onKeyUp(e) {
    const modifierCodes = ['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'];
    if (modifierCodes.includes(e.code)) {
      updateModifier(e.code, false);
    }
  }

  // ── INIT ────────────────────────────────────────────────
  function init() {
    renderKeyboardMap();
    clearHistoryBtn.addEventListener('click', clearHistory);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Focus management
    document.addEventListener('click', () => {
      document.body.focus();
    });

    // Initial animation trigger
    requestAnimationFrame(() => {
      document.body.classList.add('loaded');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();