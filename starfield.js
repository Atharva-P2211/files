// js/utils/starfield.js
const Starfield = (() => {
  let canvas, ctx, stars = [], animId;

  function init() {
    canvas = document.getElementById('starfield');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    createStars();
    animate();
    window.addEventListener('resize', resize);
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createStars();
  }

  function createStars() {
    stars = [];
    const count = Math.floor((canvas.width * canvas.height) / 4000);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5,
        speed: Math.random() * 0.3 + 0.05,
        opacity: Math.random(),
        opDir: (Math.random() > 0.5 ? 1 : -1) * 0.005,
        hue: Math.random() > 0.85 ? `rgba(0,255,255,` : `rgba(255,255,255,`
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => {
      s.opacity += s.opDir;
      if (s.opacity > 1 || s.opacity < 0) s.opDir *= -1;
      s.y += s.speed;
      if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.hue + Math.max(0, Math.min(1, s.opacity)) + ')';
      ctx.fill();
    });
    animId = requestAnimationFrame(animate);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => Starfield.init());
