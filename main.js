/* ═══════════════════════════════════════════════════════
   SISTEMA ESMERALDA — Main JS
   Scroll reveals, counters, navigation, interactions
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── Navbar Scroll ──
  const navbar = document.querySelector('.navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  function handleNavbarScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });

  // Mobile menu toggle
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }

  // ── Smooth Scroll ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offset = navbar.offsetHeight + 20;
        const pos = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: pos, behavior: 'smooth' });
      }
    });
  });

  // ── Scroll Reveal (IntersectionObserver) ──
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Don't unobserve — keep effect persistent
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ── Animated Counters ──
  function animateCounter(el) {
    const target = el.getAttribute('data-target');
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const isFloat = target.includes('.');
    const targetNum = parseFloat(target);
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = targetNum * eased;

      if (isFloat) {
        el.textContent = prefix + current.toFixed(3) + suffix;
      } else {
        el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        // Final value
        if (isFloat) {
          el.textContent = prefix + targetNum.toFixed(3) + suffix;
        } else {
          el.textContent = prefix + targetNum.toLocaleString() + suffix;
        }
      }
    }

    requestAnimationFrame(update);
  }

  // Counter observer
  const counterElements = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        entry.target.classList.add('counted');
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counterElements.forEach(el => counterObserver.observe(el));

  // ── Score Gauge Animation ──
  const gaugeEl = document.querySelector('.gauge-fill');
  if (gaugeEl) {
    const scoreObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Score 55 out of 100 → dashoffset = 565 - (55/100 * 565)
          const score = 55;
          const circumference = 565;
          const offset = circumference - (score / 100) * circumference;
          setTimeout(() => {
            gaugeEl.style.strokeDashoffset = offset;
          }, 300);
          scoreObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    scoreObserver.observe(gaugeEl);
  }

  // ── Score Factor Bars ──
  const factorBars = document.querySelectorAll('.factor-bar-fill');
  const factorObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const width = entry.target.getAttribute('data-width');
        setTimeout(() => {
          entry.target.style.width = width;
        }, 300);
        factorObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  factorBars.forEach(bar => factorObserver.observe(bar));

  // ── Sentinel Tabs ──
  const sentinelTabs = document.querySelectorAll('.sentinel-tab');
  const sentinelContents = document.querySelectorAll('.sentinel-content');

  sentinelTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');

      sentinelTabs.forEach(t => t.classList.remove('active'));
      sentinelContents.forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      const targetContent = document.getElementById(target);
      if (targetContent) targetContent.classList.add('active');
    });
  });

  // ── Typing Effect for Hero ──
  function typeWriter(element, text, speed = 40) {
    let i = 0;
    element.textContent = '';
    element.style.borderRight = '2px solid #00ff88';

    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      } else {
        // Keep cursor blinking
        element.style.animation = 'typing-cursor 1s infinite';
      }
    }

    type();
  }

  // Type hero subtitle when visible
  const heroSubtitle = document.querySelector('.hero-subtitle-typed');
  if (heroSubtitle) {
    const subtitleText = heroSubtitle.getAttribute('data-text');
    const subtitleObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          typeWriter(heroSubtitle, subtitleText, 30);
          subtitleObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    subtitleObserver.observe(heroSubtitle);
  }

  // ── Parallax on Hero (subtle) ──
  const heroContent = document.querySelector('.hero-content');
  if (heroContent && window.innerWidth > 768) {
    window.addEventListener('scroll', () => {
      const scroll = window.scrollY;
      if (scroll < window.innerHeight) {
        heroContent.style.transform = `translateY(${scroll * 0.2}px)`;
        heroContent.style.opacity = 1 - (scroll / window.innerHeight) * 0.6;
      }
    }, { passive: true });
  }

  // ── Active Nav Highlight ──
  const sections = document.querySelectorAll('.section[id]');
  function highlightNav() {
    const scrollPos = window.scrollY + 200;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);

      if (link) {
        if (scrollPos >= top && scrollPos < top + height) {
          link.style.color = '#00ff88';
        } else {
          link.style.color = '';
        }
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });

  // ── Initialize ──
  handleNavbarScroll();
  highlightNav();

})();
