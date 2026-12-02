interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

const pointerRadius = 200;
const linkDistanceSquared = 20_000;
const codeSize = 7;
const backendSnippets = [
  ['@app.get("/health")', 'def health(): return {"ok": True}'],
  ['record Task(long id, String title) {}', 'var task = new Task(1L, "Ship API");'],
  ['query = db.select(Task)', 'tasks = db.session.scalars(query)'],
  ['#include <stdint.h>', 'uint64_t request_id = 1;'],
  ['SELECT id, due_date', 'FROM tasks', "WHERE status = 'open'", 'ORDER BY due_date;'],
  ['import { createServer } from "node:http";', 'const api = createServer(handleRequest);'],
  ['db.session.add(task)', 'db.session.commit()'],
  ['response = client.get("/tasks")', 'assert response.status_code == 200'],
  ['task = Task(title="Ship API")', 'db.session.add(task)'],
  ['var pool = Executors.newFixedThreadPool(4);', 'pool.submit(job);', 'pool.shutdown();'],
  ['from flask import Flask', 'app = Flask(__name__)'],
  ['#include <string.h>', 'size_t bytes = strlen(payload);'],
  ['data = request.get_json()', 'task = Task(title=data["title"])'],
  ['CREATE INDEX ix_tasks_due', 'ON tasks (due_date);'],
  ['import { randomUUID } from "node:crypto";', 'const requestId = randomUUID();'],
  ['payload = task.to_dict()', 'return jsonify(payload), 200'],
  ['db.session.add_all(tasks)', 'db.session.flush()'],
  ['var stmt = db.prepareStatement(sql);', 'stmt.setLong(1, taskId);'],
  ['SELECT status, COUNT(*)', 'FROM tasks', 'GROUP BY status;'],
  ['struct task { int id; int done; };', 'struct task next = {.id = 7};'],
  ['client = app.test_client()', 'reply = client.get("/health")', 'assert reply.json["ok"]'],
  ['task = db.get_or_404(Task, task_id)', 'return jsonify(task.to_dict())'],
  ['import { Buffer } from "node:buffer";', 'const body = Buffer.from(payload);'],
  ['page = db.paginate(query)', 'tasks = page.items'],
  ['from flask import Blueprint', 'api = Blueprint("api", __name__)'],
  ['from uuid import uuid4', 'request_id = uuid4().hex'],
  ['var ttl = Duration.ofSeconds(30);', 'var expires = Instant.now().plus(ttl);'],
  ['SELECT DISTINCT status', 'FROM tasks', 'ORDER BY status;'],
  ['from time import monotonic', 'started = monotonic()'],
  ['#include <time.h>', 'time_t received_at = time(NULL);'],
  ['task.status = "done"', 'db.session.commit()'],
  ['SELECT task_id, COUNT(*)', 'FROM comments', 'GROUP BY task_id;'],
  ['import { once } from "node:events";', 'await once(api, "listening");'],
  ['reply = jsonify(task.to_dict())', 'reply.status_code = 201'],
  ['from datetime import date', 'today = date.today()'],
  ['var tasks = new ArrayList<Task>();', 'tasks.add(task);'],
  ['SELECT MIN(due_date)', 'FROM tasks', "WHERE status = 'open';"],
  ['schema = TaskSchema()', 'payload = schema.dump(task)'],
  ['#include <stdio.h>', 'fputs("ready", stdout);'],
  ['cache_key = f"task:{task.id}"', 'cached = cache.get(cache_key)'],
  ['SELECT id FROM tasks', 'ORDER BY created_at DESC', 'LIMIT 10;'],
  ['import { readFile } from "node:fs/promises";', 'const sql = await readFile(path, "utf8");'],
  ['from pathlib import Path', 'config = Path("config.toml")'],
  ['body = response.get_json()', 'assert "items" in body'],
  ['SELECT COUNT(*) FROM tasks', 'WHERE due_date < CURRENT_DATE;'],
  ['from flask import url_for', 'path = url_for("health")'],
  ['from collections import Counter', 'totals = Counter(task_states)'],
];

export function mountParticleField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const hover = matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)');
  const style = getComputedStyle(canvas);
  const codeColor = style.getPropertyValue('--accent').trim();
  const codeFont = `${codeSize}px ${style.getPropertyValue('--font-mono').trim()}`;
  let fragments: { x: number; y: number; left: number; text: string; opacity: number }[] = [];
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

    // Reveal stationary code through the particle field as the pointer passes.
    context.fillStyle = codeColor;
    const reveal = step > 0 && hover.matches;
    const decay = Math.exp(-step / 7);
    for (const fragment of fragments) {
      const distanceSquared = pointer ? (fragment.x - pointer.x) ** 2 + (fragment.y - pointer.y) ** 2 : Infinity;
      const target = Math.max(0, 1 - distanceSquared / (pointerRadius ** 2)) * .45;
      fragment.opacity = reveal
        ? target + (fragment.opacity - target) * decay
        : 0;
      if (fragment.opacity < .01) continue;
      context.globalAlpha = fragment.opacity;
      context.fillText(fragment.text, fragment.left, fragment.y);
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
    context.font = codeFont;
    context.textBaseline = 'top';

    const runs = backendSnippets.flat().map(text => ({ text, width: context.measureText(text).width }));
    fragments = [];
    let nextRun = 0;
    for (let y = 0; y < height; y += codeSize) {
      let left = 0;
      while (left < width) {
        const run = runs[nextRun++ % runs.length];
        fragments.push({ x: left + run.width / 2, y, left, text: run.text, opacity: 0 });
        left += run.width;
      }
    }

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
    if (event.pointerType === 'touch') clearPointer();
    else if (motion.matches) {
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
