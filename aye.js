const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let time = 0;

function heartPoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return { x, y };
}

function rotateY(x, z, angle) {
  return {
    x: x * Math.cos(angle) + z * Math.sin(angle),
    z: -x * Math.sin(angle) + z * Math.cos(angle)
  };
}

function project(x, y, z) {
  const distance = 500;
  const scale = distance / (distance - z);
  return {
    x: x * scale,
    y: y * scale,
    scale
  };
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#0b1020");
  g.addColorStop(1, "#1a1f38");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function draw3DHeart() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2 - 30;
  const rotation = time * 0.015;
  const layers = 32;
  const points = [];

  for (let layer = -layers / 2; layer <= layers / 2; layer++) {
    const depth = layer * 8;
    for (let t = 0; t <= Math.PI * 2; t += 0.045) {
      const p = heartPoint(t);

      let x = p.x * 14;
      let y = -p.y * 14;
      let z = depth;

      const thicknessScale = 1 - Math.abs(layer) / (layers / 2 + 1);
      x *= 0.75 + thicknessScale * 0.25;

      const r = rotateY(x, z, rotation);
      const pr = project(r.x, y, r.z);

      points.push({
        x: cx + pr.x,
        y: cy + pr.y,
        z: r.z,
        scale: pr.scale,
        alpha: 0.25 + (pr.scale - 0.6) * 0.9
      });
    }
  }

  points.sort((a, b) => a.z - b.z);

  for (const p of points) {
    const size = Math.max(1.2, 2.8 * p.scale);

    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 4);
    glow.addColorStop(0, `rgba(255, 120, 160, ${Math.min(0.95, p.alpha)})`);
    glow.addColorStop(0.5, `rgba(255, 60, 120, ${Math.min(0.6, p.alpha * 0.8)})`);
    glow.addColorStop(1, "rgba(255, 60, 120, 0)");

    ctx.beginPath();
    ctx.fillStyle = glow;
    ctx.arc(p.x, p.y, size * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.beginPath();
  let started = false;

  for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.02) {
    const p = heartPoint(t);
    const x = p.x * 14;
    const y = -p.y * 14;
    const z = 140 * Math.sin(time * 0.015);

    const r = rotateY(x, z, rotation);
    const pr = project(r.x, y, r.z);

    if (!started) {
      ctx.moveTo(cx + pr.x, cy + pr.y);
      started = true;
    } else {
      ctx.lineTo(cx + pr.x, cy + pr.y);
    }
  }

  ctx.closePath();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 220, 230, 0.9)";
  ctx.shadowColor = "rgba(255, 100, 150, 0.9)";
  ctx.shadowBlur = 25;
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawFloatingParticles() {
  for (let i = 0; i < 50; i++) {
    const angle = i * 0.35 + time * 0.02;
    const radius = 170 + 25 * Math.sin(time * 0.03 + i);
    const x = canvas.width / 2 + Math.cos(angle) * radius;
    const y = canvas.height / 2 - 30 + Math.sin(angle * 1.3) * radius * 0.45;

    const size = 1.5 + 1.2 * Math.sin(time * 0.05 + i);
    ctx.beginPath();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.arc(x, y, Math.max(0.5, size), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawText() {
  const pulse = 1 + 0.04 * Math.sin(time * 0.08);

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2 + 185);
  ctx.scale(pulse, pulse);

  ctx.textAlign = "center";
  ctx.font = "bold 44px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(255, 100, 160, 1)";
  ctx.shadowBlur = 22;
  ctx.fillText("Anh yeu emmmmmm", 0, 0);

  ctx.restore();
}

function animate() {
  time++;
  drawBackground();
  drawFloatingParticles();
  draw3DHeart();
  drawText();
  requestAnimationFrame(animate);
}

animate();