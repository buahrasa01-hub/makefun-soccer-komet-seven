export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mousePressed = new Set();
  const state = { pointer: null, down: false, target: null };
  const prevent = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Shift']);
  window.addEventListener('keydown', event => {
    if (prevent.has(event.key)) event.preventDefault();
    const key = event.key.toLowerCase();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
  });
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    state.pointer = { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 720 / rect.height };
  };
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointerdown', event => { point(event); state.down = true; state.target = { ...state.pointer }; mousePressed.add(event.button); canvas.setPointerCapture?.(event.pointerId); });
  window.addEventListener('pointerup', () => { state.down = false; });
  return {
    held: (...names) => names.some(name => keys.has(name.toLowerCase())),
    just: (...names) => names.some(name => pressed.has(name.toLowerCase())),
    matching: pattern => [...keys].find(key => pattern.test(key)),
    consume: () => { pressed.clear(); mousePressed.clear(); },
    justMouse: button => mousePressed.has(button),
    get pointer() { return state.pointer; },
    get target() { return state.target; },
    clearTarget: () => { state.target = null; },
    get down() { return state.down; },
  };
}
