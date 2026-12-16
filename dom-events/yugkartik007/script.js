/* WD-03 — Keyboard Event Visualizer script
 * Author: yugkartik007
 * Vanilla JS, no dependencies, handles all key types cleanly
 */

(function () {
  'use strict';

  // DOM elements
  const keyValueEl = document.getElementById('key-value');
  const codeValueEl = document.getElementById('code-value');
  const modifiersEl = document.getElementById('modifiers');
  const historyEl = document.getElementById('history');

  // State
  const activeModifiers = new Set();
  const history = [];
  const MAX_HISTORY = 5;

  // Modifier key mapping
  const MODIFIER_MAP = {
    Shift: 'Shift',
    Control: 'Control',
    Alt: 'Alt',
    Meta: 'Meta',
  };

  // Prettify key for display (handle Space, etc.)
  function formatKey(key) {
    if (key === ' ') return 'Space';
    if (key === 'Escape') return 'Escape';
    if (key === 'Enter') return 'Enter';
    if (key === 'Tab') return 'Tab';
    if (key === 'Backspace') return 'Backspace';
    if (key === 'Delete') return 'Delete';
    if (key === 'ArrowUp') return 'ArrowUp';
    if (key === 'ArrowDown') return 'ArrowDown';
    if (key === 'ArrowLeft') return 'ArrowLeft';
    if (key === 'ArrowRight') return 'ArrowRight';
    if (key === 'CapsLock') return 'CapsLock';
    if (key === 'ContextMenu') return 'ContextMenu';
    if (key === 'PrintScreen') return 'PrintScreen';
    if (key === 'ScrollLock') return 'ScrollLock';
    if (key === 'Pause') return 'Pause';
    if (key === 'Insert') return 'Insert';
    if (key === 'Home') return 'Home';
    if (key === 'End') return 'End';
    if (key === 'PageUp') return 'PageUp';
    if (key === 'PageDown') return 'PageDown';
    if (key === 'NumLock') return 'NumLock';
    if (key.startsWith('F') && /^F\d+$/.test(key)) return key;
    return key;
  }

  // Update modifier display
  function updateModifiers() {
    document.querySelectorAll('.mod').forEach((el) => {
      const mod = el.dataset.mod;
      if (activeModifiers.has(mod)) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });
  }

  // Add to history
  function addToHistory(key) {
    // Remove placeholder if present
    const placeholder = historyEl.querySelector('.history-placeholder');
    if (placeholder) placeholder.remove();

    // Create history item
    const item = document.createElement('span');
    item.className = 'history-item';
    item.textContent = key;
    historyEl.insertBefore(item, historyEl.firstChild);

    // Trim to MAX_HISTORY
    while (historyEl.children.length > MAX_HISTORY) {
      historyEl.removeChild(historyEl.lastChild);
    }
  }

  // Handle keydown
  function onKeyDown(e) {
    // Update modifier state
    if (MODIFIER_MAP[e.key]) {
      activeModifiers.add(MODIFIER_MAP[e.key]);
      updateModifiers();
    }

    // Display key and code
    const displayKey = formatKey(e.key);
    keyValueEl.textContent = displayKey;
    keyValueEl.classList.add('pressed');
    codeValueEl.textContent = e.code;

    // Clear pressed class after animation
    setTimeout(() => {
      keyValueEl.classList.remove('pressed');
    }, 150);

    // Add to history (only for non-modifier keys, or all keys if you prefer)
    if (!MODIFIER_MAP[e.key]) {
      addToHistory(displayKey);
    }
  }

  // Handle keyup
  function onKeyUp(e) {
    if (MODIFIER_MAP[e.key]) {
      activeModifiers.delete(MODIFIER_MAP[e.key]);
      updateModifiers();
    }
  }

  // Attach listeners
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Cleanup on unload (not strictly needed but good practice)
  window.addEventListener('beforeunload', () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  });
})();