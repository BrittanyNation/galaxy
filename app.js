const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

class Particle {
  constructor(x, y, mode) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 3 + 1;
    this.mode = mode;

    if (mode === "gravity") {
      this.speedX = (Math.random() - 0.5) * 2;
      this.speedY = (Math.random() - 0.5) * 2;
    } else {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      this.speedX = Math.cos(angle) * speed;
      this.speedY = Math.sin(angle) * speed;
    }

    this.color = this.getRandomColor();
    this.life = 1;
    this.decay = Math.random() * 0.01 + 0.005;
  }

  getRandomColor() {
    const colors = [
      "rgba(139, 92, 246, ",
      "rgba(6, 182, 212, ",
      "rgba(236, 72, 153, ",
      "rgba(224, 242, 254, "
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update(particles) {
    if (this.mode === "gravity") {
      particles.forEach((particle) => {
        if (particle !== this) {
          const dx = particle.x - this.x;
          const dy = particle.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150 && distance > 0) {
            const force = 0.1 / distance;
            this.speedX += dx * force;
            this.speedY += dy * force;
          }
        }
      });

      this.speedX *= 0.99;
      this.speedY *= 0.99;
    } else {
      this.speedX *= 0.98;
      this.speedY *= 0.98;
      this.life -= this.decay;
    }

    this.x += this.speedX;
    this.y += this.speedY;

    if (this.x < 0 || this.x > canvas.width) this.speedX *= -0.8;
    if (this.y < 0 || this.y > canvas.height) this.speedY *= -0.8;

    this.x = Math.max(0, Math.min(canvas.width, this.x));
    this.y = Math.max(0, Math.min(canvas.height, this.y));
  }

  draw() {
    const alpha = this.mode === "explosion" ? this.life : 0.8;
    ctx.fillStyle = this.color + alpha + ")";
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color + "0.5)";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

let particles = [];
let mode = "gravity";
let mouseDown = false;
let lastTime = performance.now();
let fps = 60;

canvas.addEventListener("mousedown", () => (mouseDown = true));
canvas.addEventListener("mouseup", () => (mouseDown = false));

canvas.addEventListener("mousemove", (e) => {
  if (!mouseDown) return;
  for (let i = 0; i < 5; i++) particles.push(new Particle(e.x, e.y, mode));
});

canvas.addEventListener("touchstart", (e) => {
  mouseDown = true;
  e.preventDefault();
});

canvas.addEventListener("touchend", () => (mouseDown = false));

canvas.addEventListener("touchmove", (e) => {
  if (!mouseDown) return;
  const touch = e.touches[0];
  for (let i = 0; i < 5; i++) particles.push(new Particle(touch.clientX, touch.clientY, mode));
  e.preventDefault();
});

document.getElementById("gravityBtn").addEventListener("click", () => {
  mode = "gravity";
  document.getElementById("mode").textContent = "Gravity";
});

document.getElementById("explosionBtn").addEventListener("click", () => {
  mode = "explosion";
  document.getElementById("mode").textContent = "Explosion";
});

document.getElementById("resetBtn").addEventListener("click", () => {
  particles = [];
});

function animate() {
  const currentTime = performance.now();
  fps = Math.round(1000 / (currentTime - lastTime));
  lastTime = currentTime;

  ctx.fillStyle = "rgba(10, 1, 24, 0.1)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter((p) => !(mode === "explosion" && p.life <= 0));

  particles.forEach((p) => {
    p.update(particles);
    p.draw();
  });

  if (mode === "gravity") {
    particles.forEach((p1, i) => {
      particles.slice(i + 1).forEach((p2) => {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 100) {
          ctx.strokeStyle = `rgba(139, 92, 246, ${0.2 * (1 - distance / 100)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      });
    });
  }

  document.getElementById("particleCount").textContent = particles.length;
  document.getElementById("fps").textContent = fps;

  requestAnimationFrame(animate);
}

// Initial particles
for (let i = 0; i < 50; i++) {
  particles.push(
    new Particle(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      "gravity"
    )
  );
}

animate();
