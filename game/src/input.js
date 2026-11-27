// Gobble Dash — input: keyboard and mouse, both first-class.
// Keyboard: arrows / WASD to move and jump, Space to jump, Shift to
// dash, H to hide in a haystack, M to mute, Enter to start/restart.
// Mouse: click the upper half to jump, hold the left or right edge to
// run slower or faster, hold Shift... no — hold the right mouse button
// to dash, click a haystack's prompt to hide, click buttons to start.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 };

  function codeOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
    mouse.clickX = p.x;
    mouse.clickY = p.y;
  });
  canvas.addEventListener('pointerup', () => { mouse.down = false; });
  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('pointerleave', () => { mouse.down = false; });

  return {
    // Held keys.
    get up() {
      return keys.has('ArrowUp') || keys.has('KeyW');
    },
    get down() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    get left() {
      return keys.has('ArrowLeft') || keys.has('KeyA');
    },
    get right() {
      return keys.has('ArrowRight') || keys.has('KeyD');
    },
    get dash() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight') || (mouse.down && mouse.x > 820);
    },
    // Edge-of-frame keys, consumed once per press.
    jumpPressed() {
      if (pressed.has('ArrowUp') || pressed.has('KeyW') || pressed.has('Space')) {
        pressed.delete('ArrowUp');
        pressed.delete('KeyW');
        pressed.delete('Space');
        return true;
      }
      return false;
    },
    hidePressed() {
      if (pressed.has('KeyH')) {
        pressed.delete('KeyH');
        return true;
      }
      return false;
    },
    confirmPressed() {
      if (pressed.has('Enter') || pressed.has('Space')) {
        pressed.delete('Enter');
        pressed.delete('Space');
        return true;
      }
      return false;
    },
    mutePressed() {
      if (pressed.has('KeyM')) {
        pressed.delete('KeyM');
        return true;
      }
      return false;
    },
    pausePressed() {
      if (pressed.has('KeyP')) {
        pressed.delete('KeyP');
        return true;
      }
      return false;
    },
    // Mouse: a fresh click this frame, and where it was.
    click() {
      if (!mouse.clicked) return null;
      mouse.clicked = false;
      return { x: mouse.clickX, y: mouse.clickY };
    },
    mousePos() {
      return { x: mouse.x, y: mouse.y, down: mouse.down };
    },
    // Mouse steering: holding the left/right edge of the screen
    // slows the turkey down or speeds it up.
    get mouseLeft() {
      return mouse.down && mouse.x < 140;
    },
    get mouseRight() {
      return mouse.down && mouse.x > 820;
    },
  };
}
