/* ═══════════════════════════════════════════════════════
   SISTEMA ESMERALDA — Particle System
   Constellation-style satellite particles
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: -1000, y: -1000 };
  let animFrameId;

  const CONFIG = {
    particleCount: 80,
    maxDistance: 160,
    particleMinSize: 1,
    particleMaxSize: 3,
    speed: 0.3,
    mouseRadius: 200,
    colors: [
      'rgba(0, 255, 136, 0.6)',
      'rgba(0, 204, 106, 0.5)',
      'rgba(61, 186, 118, 0.4)',
      'rgba(45, 122, 79, 0.3)',
      'rgba(0, 255, 136, 0.8)',
    ],
    lineColor: 'rgba(0, 255, 136, ',
    glowParticles: 8,
  };

  // Adjust particle count on smaller screens
  function getParticleCount() {
    if (width < 480) return 30;
    if (width < 768) return 45;
    if (width < 1024) return 60;
    return CONFIG.particleCount;
  }

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = CONFIG.particleMinSize + Math.random() * (CONFIG.particleMaxSize - CONFIG.particleMinSize);
      this.speedX = (Math.random() - 0.5) * CONFIG.speed;
      this.speedY = (Math.random() - 0.5) * CONFIG.speed;
      this.color = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
      this.opacity = 0.3 + Math.random() * 0.7;
      this.pulseSpeed = 0.005 + Math.random() * 0.01;
      this.pulsePhase = Math.random() * Math.PI * 2;
      this.isGlow = Math.random() < (CONFIG.glowParticles / CONFIG.particleCount);
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Mouse interaction
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < CONFIG.mouseRadius) {
        const force = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius;
        this.x -= dx * force * 0.02;
        this.y -= dy * force * 0.02;
      }

      // Pulse
      this.pulsePhase += this.pulseSpeed;
      const pulseFactor = 0.7 + 0.3 * Math.sin(this.pulsePhase);
      this.currentOpacity = this.opacity * pulseFactor;

      // Wrap edges
      if (this.x < -20) this.x = width + 20;
      if (this.x > width + 20) this.x = -20;
      if (this.y < -20) this.y = height + 20;
      if (this.y > height + 20) this.y = -20;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.currentOpacity;
      ctx.fill();

      // Glow for special particles
      if (this.isGlow) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.size * 4
        );
        gradient.addColorStop(0, 'rgba(0, 255, 136, 0.15)');
        gradient.addColorStop(1, 'rgba(0, 255, 136, 0)');
        ctx.fillStyle = gradient;
        ctx.globalAlpha = this.currentOpacity * 0.5;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.maxDistance) {
          const opacity = (1 - dist / CONFIG.maxDistance) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = CONFIG.lineColor + opacity + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawLines();
    animFrameId = requestAnimationFrame(animate);
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    const targetCount = getParticleCount();
    if (particles.length !== targetCount) {
      particles = [];
      for (let i = 0; i < targetCount; i++) {
        particles.push(new Particle());
      }
    }
  }

  function init() {
    resize();
    animate();
  }

  // Events
  window.addEventListener('resize', () => {
    cancelAnimationFrame(animFrameId);
    resize();
    animate();
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  // Touch support
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
