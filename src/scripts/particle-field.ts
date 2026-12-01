interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

const pointerRadius = 200;
const linkDistanceSquared = 20_000;

export function mountParticleField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let particles: Particle[] = [];
  let pointer: { x: number; y: number } | null = null;
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;

  function draw(step: number) {
    if (!context) return;
    context.clearRect(0, 0, width, height);

    for (const particle of particles) {
      if (pointer && step) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < pointerRadius) {
          const push = (1 - distance / pointerRadius) * 5 * step;
          particle.x += dx / distance * push;
          particle.y += dy / distance * push;
        }
      }

      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      if (particle.x < 0 || particle.x > width) {
        particle.vx = particle.x < 0 ? Math.abs(particle.vx) : -Math.abs(particle.vx);
        particle.x = Math.max(0, Math.min(width, particle.x));
      }
      if (particle.y < 0 || particle.y > height) {
        particle.vy = particle.y < 0 ? Math.abs(particle.vy) : -Math.abs(particle.vy);
        particle.y = Math.max(0, Math.min(height, particle.y));
      }
    }

    for (const [index, particle] of particles.entries()) {
      const nearPointer = pointer && Math.hypot(particle.x - pointer.x, particle.y - pointer.y) < pointerRadius;
      for (let next = index + 1; next < particles.length; next++) {
        const other = particles[next];
        const distance = (particle.x - other.x) ** 2 + (particle.y - other.y) ** 2;
        if (distance >= linkDistanceSquared) continue;
        const highlighted = nearPointer ||
          (pointer && Math.hypot(other.x - pointer.x, other.y - pointer.y) < pointerRadius);
        context.strokeStyle = highlighted ? '#fff' : '#c896ff';
        context.globalAlpha = (1 - distance / linkDistanceSquared) * (highlighted ? 0.65 : 0.28);
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }

    context.fillStyle = '#bf80ff';
    context.globalAlpha = 0.8;
    for (const particle of particles) {
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function resize() {
    if (!context) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.setTransform(scale, 0, 0, scale, 0, 0);

    particles = Array.from({ length: Math.min(260, Math.ceil(width * height / 9000)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.random() * 0.4 - 0.2,
      vy: Math.random() * 0.4 - 0.2,
      radius: 1 + Math.random() * 2,
    }));
    draw(0);
  }

  function animate(time: number) {
    const step = lastTime ? Math.min(2, (time - lastTime) / (1000 / 60)) : 1;
    lastTime = time;
    draw(step);
    frame = requestAnimationFrame(animate);
  }

  function clearPointer() {
    pointer = null;
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    clearPointer();
    if (motion.matches && !document.hidden) frame = requestAnimationFrame(animate);
    else draw(0);
  }

  window.addEventListener('pointermove', (event) => {
    if (motion.matches && event.pointerType !== 'touch') {
      pointer = { x: event.clientX, y: event.clientY };
    }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearPointer);
  window.addEventListener('blur', clearPointer);
  document.addEventListener('visibilitychange', updateMotion);
  motion.addEventListener('change', updateMotion);
  new ResizeObserver(resize).observe(canvas);
  resize();
  updateMotion();
}
