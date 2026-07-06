// ===== LANDING PAGE — STAR FIELD + PARTICLES =====
(function () {
  const canvas = document.getElementById('landing-canvas');
  const ctx = canvas.getContext('2d');
  let w, h;
  let stars = [];
  let particles = [];
  let mouse = { x: null, y: null };
  let landingActive = true;
  let warpSpeed = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Stars (background depth)
  for (let i = 0; i < 300; i++) {
    stars.push({
      x: Math.random() * 2000 - 1000,
      y: Math.random() * 2000 - 1000,
      z: Math.random() * 1000,
      size: Math.random() * 1.5 + 0.3,
    });
  }

  // Floating particles
  for (let i = 0; i < 80; i++) {
    const angle = Math.random() * Math.PI * 2;
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 3 + 1,
      vx: Math.cos(angle) * 0.3,
      vy: Math.sin(angle) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.6 ? '#ff6b9d' : Math.random() > 0.3 ? '#7c6aff' : '#00e5a0',
      pulse: Math.random() * Math.PI * 2,
    });
  }

  function draw() {
    if (!landingActive) return;
    ctx.fillStyle = 'rgba(3,3,8,0.3)';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    // Draw stars (3D starfield)
    stars.forEach(s => {
      s.z -= 0.5 + warpSpeed;
      if (s.z <= 0) {
        s.z = 1000;
        s.x = Math.random() * 2000 - 1000;
        s.y = Math.random() * 2000 - 1000;
      }

      const sx = (s.x / s.z) * 400 + cx;
      const sy = (s.y / s.z) * 400 + cy;
      const size = (1 - s.z / 1000) * s.size * (1 + warpSpeed * 0.3);
      const alpha = (1 - s.z / 1000) * 0.8;

      // Star trail during warp
      if (warpSpeed > 2) {
        const prevZ = s.z + 5 + warpSpeed;
        const psx = (s.x / prevZ) * 400 + cx;
        const psy = (s.y / prevZ) * 400 + cy;
        ctx.beginPath();
        ctx.moveTo(psx, psy);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = `rgba(124,106,255,${alpha * 0.5})`;
        ctx.lineWidth = size * 0.5;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(size, 0.3), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,200,255,${alpha})`;
      ctx.fill();
    });

    // Draw floating particles
    particles.forEach((p, i) => {
      p.pulse += 0.03;
      const a = p.alpha + Math.sin(p.pulse) * 0.15;

      // Mouse attraction (gentle)
      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200 && dist > 0) {
          p.vx += (dx / dist) * 0.02;
          p.vy += (dy / dist) * 0.02;
        }
      }

      p.vx *= 0.995;
      p.vy *= 0.995;
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;

      // Glow
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + 4, 0, Math.PI * 2);
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size + 4);
      glow.addColorStop(0, p.color.replace(')', `,${a * 0.3})`).replace('rgb', 'rgba'));
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fill();

      // Core
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(')', `,${a})`).replace('#', '');
      // Use hex to rgba
      const hex = p.color;
      const r = parseInt(hex.slice(1,3),16);
      const g = parseInt(hex.slice(3,5),16);
      const b = parseInt(hex.slice(5,7),16);
      ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
      ctx.fill();

      // Connections
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(124,106,255,${0.08 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    });

    requestAnimationFrame(draw);
  }

  // Initial clear
  ctx.fillStyle = '#030308';
  ctx.fillRect(0, 0, w, h);
  draw();

  // ===== Counter Animation =====
  function animateCounters() {
    document.querySelectorAll('.counter-num').forEach(el => {
      const target = parseInt(el.dataset.target);
      let current = 0;
      const step = Math.max(1, Math.floor(target / 40));
      const interval = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(interval);
        }
        el.textContent = current + '+';
      }, 50);
    });
  }

  // Start counters after landing loads
  setTimeout(animateCounters, 2800);

  // ===== Landing → Portfolio Transition =====
  const landing = document.getElementById('landing');
  const portfolio = document.getElementById('portfolio');
  const landingBtn = document.getElementById('landing-btn');

  function enterPortfolio() {
    if (landing.classList.contains('hidden')) return;

    // Warp speed effect
    warpSpeed = 15;

    setTimeout(() => {
      landing.classList.add('hidden');
      portfolio.classList.add('visible');
      document.body.style.overflow = 'auto';
    }, 600);

    setTimeout(() => {
      landingActive = false;
      landing.style.display = 'none';
    }, 1800);
  }

  landingBtn.addEventListener('click', enterPortfolio);

  // Scroll to enter
  let scrolled = false;
  window.addEventListener('wheel', () => {
    if (!scrolled && !landing.classList.contains('hidden')) {
      scrolled = true;
      enterPortfolio();
    }
  }, { passive: true });

  // Touch swipe
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    const diff = touchStartY - e.changedTouches[0].clientY;
    if (diff > 50 && !landing.classList.contains('hidden')) enterPortfolio();
  }, { passive: true });

  // Keyboard enter
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !landing.classList.contains('hidden')) {
      e.preventDefault();
      enterPortfolio();
    }
  });

  document.body.style.overflow = 'hidden';
})();

// ===== Typing Animation =====
const typingElement = document.getElementById('typing-text');
const roles = [
  'AI & STEM ENGINEER',
  'IoT Developer',
  'Software Engineer',
  'Robotics Innovator',
  'Technical Trainer',
  'PROGRAM MENTOR',
  'Founder & CEO',
  'AI/ML Enthusiast',
  'Drone Engineer',
];
let roleIndex = 0, charIndex = 0, isDeleting = false, typingSpeed = 80;

function typeText() {
  const currentRole = roles[roleIndex];
  if (isDeleting) {
    typingElement.textContent = currentRole.substring(0, charIndex - 1);
    charIndex--;
    typingSpeed = 35;
  } else {
    typingElement.textContent = currentRole.substring(0, charIndex + 1);
    charIndex++;
    typingSpeed = 70;
  }
  if (!isDeleting && charIndex === currentRole.length) { typingSpeed = 2000; isDeleting = true; }
  else if (isDeleting && charIndex === 0) { isDeleting = false; roleIndex = (roleIndex + 1) % roles.length; typingSpeed = 300; }
  setTimeout(typeText, typingSpeed);
}
typeText();

// ===== Theme Toggle =====
const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme') || 'dark';
root.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// ===== Navbar scroll =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== Mobile menu =====
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
navToggle.addEventListener('click', () => {
  navMenu.classList.toggle('open');
  navToggle.classList.toggle('active');
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.classList.remove('active');
  });
});

// ===== Active nav on scroll =====
const sections = document.querySelectorAll('section[id]');
function highlightNavLink() {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top = section.offsetTop, height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) link.classList.toggle('active', scrollY >= top && scrollY < top + height);
  });
}
window.addEventListener('scroll', highlightNavLink);

// ===== Scroll reveal =====
(function () {
  const els = document.querySelectorAll(
    '.about-grid, .skill-category, .project-card, .timeline-item, .contact-form, .contact-info, .edu-card, .cert-card, .achievement-card, .hobby-item'
  );
  els.forEach(el => el.classList.add('fade-in'));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
})();

// ===== Contact form =====
document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  const orig = btn.innerHTML;
  btn.innerHTML = '<span class="btn-icon">✅</span> Message Sent!';
  btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
  btn.disabled = true;
  setTimeout(() => { btn.innerHTML = orig; btn.style.background = ''; btn.disabled = false; e.target.reset(); }, 3000);
});

// ===== Smooth scroll =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});