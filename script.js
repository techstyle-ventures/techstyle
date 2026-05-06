/* =====================================================
   TechStyle Ventures – script.js
   ===================================================== */

'use strict';

/* ====================================================
   1. CANVAS PARTICLE ANIMATION
   ==================================================== */
(function initParticles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles, mouse = { x: null, y: null };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    spawnParticles();
  }

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  function spawnParticles() {
    const count = Math.floor((W * H) / 14000);
    particles = Array.from({ length: count }, () => createParticle());
  }

  function createParticle() {
    return {
      x:  randomBetween(0, W),
      y:  randomBetween(0, H),
      vx: randomBetween(-0.4, 0.4),
      vy: randomBetween(-0.4, 0.4),
      r:  randomBetween(1, 2.5),
      alpha: randomBetween(0.3, 0.8),
      hue: Math.random() < 0.6 ? 250 : (Math.random() < 0.5 ? 330 : 160), // purple / pink / green
    };
  }

  function drawConnections() {
    const maxDist = 110;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < maxDist) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `hsla(250,80%,75%,${(1 - d / maxDist) * 0.18})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function drawMouseLines() {
    if (mouse.x == null) return;
    const maxDist = 140;
    particles.forEach(p => {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d  = Math.hypot(dx, dy);
      if (d < maxDist) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `hsla(${p.hue},80%,70%,${(1 - d / maxDist) * 0.45})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    });
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    drawMouseLines();

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue},80%,75%,${p.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(tick);
  }

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', () => { mouse.x = mouse.y = null; });

  window.addEventListener('resize', resize);
  resize();
  tick();
}());


/* ====================================================
   2. TYPEWRITER EFFECT
   ==================================================== */
(function initTypewriter() {
  const el = document.getElementById('typewriter-text');
  if (!el) return;

  const phrases = [
    'End-to-End Software Solutions',
    'Scalable Cloud Architecture',
    'AI-Powered Applications',
    'Digital Transformation',
    'Enterprise Technology',
  ];

  let phraseIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const current = phrases[phraseIdx];
    if (deleting) {
      charIdx--;
    } else {
      charIdx++;
    }

    el.textContent = current.substring(0, charIdx);

    let delay = deleting ? 42 : 80;

    if (!deleting && charIdx === current.length) {
      delay = 1800;
      deleting = true;
    } else if (deleting && charIdx === 0) {
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }

  type();
}());


/* ====================================================
   3. NAVBAR SCROLL EFFECT & MOBILE MENU
   ==================================================== */
(function initNav() {
  const nav   = document.getElementById('main-nav');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      hamburger.setAttribute('aria-expanded', isOpen);
      hamburger.querySelectorAll('span')[0].style.transform = isOpen ? 'rotate(45deg) translate(5px,5px)' : '';
      hamburger.querySelectorAll('span')[1].style.opacity  = isOpen ? '0' : '1';
      hamburger.querySelectorAll('span')[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px,-5px)' : '';
    });

    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }
}());


/* ====================================================
   4. SCROLL-REVEAL (INTERSECTION OBSERVER)
   ==================================================== */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach((el, i) => {
    const parent = el.parentElement;
    if (parent && parent.classList.contains('stagger')) {
      el.style.setProperty('--i', i);
    }
    io.observe(el);
  });
}());


/* ====================================================
   5. ANIMATED COUNTERS
   ==================================================== */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const dec    = el.dataset.dec || 0;
        const duration = 1800;
        const start = performance.now();

        function update(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = (eased * target).toFixed(dec) + suffix;
          if (progress < 1) requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
}());


/* ====================================================
   6. CONTACT FORM
   ==================================================== */
(function initForm() {
  // ── Replace this with your Formspree endpoint ──────────────────────────────
  // 1. Sign up free at https://formspree.io
  // 2. Create a new form and copy the endpoint (e.g. https://formspree.io/f/abcdefgh)
  // 3. Paste it below
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';
  // ───────────────────────────────────────────────────────────────────────────

  const form  = document.getElementById('contact-form');
  const toast = document.getElementById('toast');
  if (!form || !toast) return;

  function showToast(msg, type = 'success') {
    toast.textContent  = (type === 'success' ? '✅ ' : '❌ ') + msg;
    toast.className    = `show ${type}`;
    setTimeout(() => { toast.className = ''; }, 4500);
  }

  function validateForm() {
    const required = form.querySelectorAll('[required]');
    for (const field of required) {
      if (!field.value.trim()) {
        field.focus();
        showToast('Please fill in all required fields.', 'error');
        return false;
      }
      // Use the browser's built-in ValidityState for type-specific checks (e.g. email format)
      if (field.validity && !field.validity.valid) {
        field.focus();
        showToast('Please enter a valid email address.', 'error');
        return false;
      }
    }
    return true;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();

    if (FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID')) {
      console.error(
        '[Contact form] Formspree endpoint not configured. ' +
        'Replace YOUR_FORM_ID in script.js with your real Formspree form ID.'
      );
      showToast('Contact form is not configured yet. Please check back later.', 'error');
      return;
    }

    if (!validateForm()) return;

    const btn = form.querySelector('.form-submit');
    // The button label lives inside a <span>; fall back to the button itself if absent
    const btnSpan = btn.querySelector('span') || btn;
    btn.disabled  = true;
    btnSpan.textContent = 'Sending…';

    try {
      const data = new FormData(form);
      const res  = await fetch(FORMSPREE_ENDPOINT, {
        method:  'POST',
        body:    data,
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        form.reset();
        showToast("Your message was sent! We'll be in touch soon.");
      } else {
        const json = await res.json().catch(() => ({}));
        const msg  = (json.errors && json.errors.map(err => err.message).join(', ')) ||
                     'Submission failed. Please try again.';
        showToast(msg, 'error');
      }
    } catch {
      showToast('Network error. Please check your connection and try again.', 'error');
    } finally {
      btn.disabled = false;
      btnSpan.textContent = 'Send Message →';
    }
  });
}());


/* ====================================================
   7. SMOOTH ACTIVE NAV HIGHLIGHT
   ==================================================== */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!sections.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          l.style.color = l.getAttribute('href') === `#${id}`
            ? 'var(--text)' : '';
        });
      }
    });
  }, { threshold: 0.45 });

  sections.forEach(s => io.observe(s));
}());
