// Text that resolves out of random glyphs, left to right, like a signal locking on.
// It edits the element's text node in place, so React keeps owning that node.
// The target comes from data-text (kept current by React), so a language switch just works.
const GLYPHS = '▲◆▼░▒▓/\\|+*#<>01';

export function scramble(el, { duration = 900 } = {}) {
  const target = el.dataset.text ?? el.textContent;
  const node = el.firstChild;
  if (!node || node.nodeType !== 3) return;
  if (el._raf) cancelAnimationFrame(el._raf);
  const start = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - start) / duration);
    const shown = Math.floor(t * target.length);
    let out = target.slice(0, shown);
    for (let i = shown; i < target.length; i++) {
      out += target[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    node.nodeValue = out;
    if (t < 1) el._raf = requestAnimationFrame(tick);
    else node.nodeValue = target;
  };
  el._raf = requestAnimationFrame(tick);
}
