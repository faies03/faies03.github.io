type Sample = { x: number; y: number; time: number };

const tailLength = 72;
const lifetime = 400;
// Only allocate the pixels the pencil can reach during one stroke tail.
const radius = tailLength + 2;
const size = 2 * radius;

export function mountSketchTrail(section: HTMLElement) {
  const layer = section.querySelector<HTMLElement>('.sketch-layer');
  const canvas = layer?.querySelector('canvas');
  const ink = canvas?.getContext('2d');
  if (!layer || !canvas || !ink) return;

  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const samples: Sample[] = [];
  let frame = 0;

  const clear = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    samples.length = 0;
    ink.clearRect(0, 0, size, size);
  };

  const draw = (now: number) => {
    frame = 0;
    const head = samples.at(-1);
    if (!head || now - head.time >= lifetime) {
      clear();
      return;
    }

    const bounds = layer.getBoundingClientRect();
    const left = head.x - radius;
    const top = head.y - radius;
    canvas.style.transform = `translate(${left - bounds.left}px, ${top - bounds.top}px)`;
    ink.clearRect(0, 0, size, size);

    let remaining = tailLength;
    for (let i = samples.length - 1; i > 0; i--) {
      const end = samples[i];
      const start = samples[i - 1];
      const age = Math.max(0, now - end.time);
      if (age >= lifetime || remaining <= 0) {
        samples.splice(0, i);
        break;
      }

      const dx = start.x - end.x;
      const dy = start.y - end.y;
      const distance = Math.hypot(dx, dy);
      const fraction = Math.min(remaining / distance, 1);
      ink.globalAlpha = .72 * (1 - age / lifetime);
      ink.beginPath();
      ink.moveTo(end.x - left, end.y - top);
      ink.lineTo(end.x - left + dx * fraction, end.y - top + dy * fraction);
      ink.stroke();
      remaining -= distance;
    }
    frame = requestAnimationFrame(draw);
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    // Coalesced samples preserve bends between browser pointermove events.
    const events = event.getCoalescedEvents?.() ?? [];
    for (const sample of [...events, event]) {
      const last = samples.at(-1);
      if (last?.x === sample.clientX && last.y === sample.clientY) continue;
      samples.push({ x: sample.clientX, y: sample.clientY, time: sample.timeStamp });
    }
    if (!frame) frame = requestAnimationFrame(draw);
  };

  const configure = () => {
    clear();
    section.removeEventListener('pointermove', move);
    if (!enabled.matches) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = canvas.height = Math.ceil(size * scale);
    canvas.style.width = canvas.style.height = size + 'px';
    ink.scale(canvas.width / size, canvas.height / size);
    ink.strokeStyle = getComputedStyle(section).getPropertyValue('--accent').trim();
    ink.lineWidth = 1.1;
    ink.lineCap = 'round';
    ink.setLineDash([1.6, .65]);
    section.addEventListener('pointermove', move, { passive: true });
  };

  enabled.addEventListener('change', configure);
  section.addEventListener('pointerleave', clear);
  section.addEventListener('pointercancel', clear);
  window.addEventListener('scroll', clear, { passive: true });
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
  configure();
}
