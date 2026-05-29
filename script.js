/* ============================================================
   AURUM — LUXURY RESTAURANT
   script.js
   ============================================================ */

/* ── NAVBAR SCROLL ──────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ── HAMBURGER MENU ─────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.classList.toggle('active', open);
  hamburger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', false);
    document.body.style.overflow = '';
  });
});

/* ── ACTIVE NAV LINK ON SCROLL ──────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link[href^="#"]');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.35 });
sections.forEach(s => observer.observe(s));

/* ── SCROLL REVEAL ──────────────────────────────────────── */
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => revealObs.observe(el));

/* ── COUNTER ANIMATION ──────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1600;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-num').forEach(el => counterObs.observe(el));

/* ── MENU TABS ──────────────────────────────────────────── */
const tabBtns   = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', false); });
    tabPanels.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    btn.setAttribute('aria-selected', true);
    const panel = document.getElementById(btn.dataset.tab);
    if (panel) {
      panel.classList.add('active');
      // Re-trigger reveal for newly shown cards
      panel.querySelectorAll('.reveal:not(.visible)').forEach(el => {
        revealObs.observe(el);
      });
    }
  });
});

/* ── REVIEWS SLIDER ─────────────────────────────────────── */
const track     = document.getElementById('reviewsTrack');
const dotsWrap  = document.getElementById('sliderDots');
const cards     = track ? track.querySelectorAll('.review-card') : [];
let current     = 0;
let autoSlide;

function getVisible() {
  const w = window.innerWidth;
  if (w < 600) return 1;
  if (w < 900) return 2;
  return 3;
}

function buildDots() {
  if (!dotsWrap) return;
  dotsWrap.innerHTML = '';
  const vis = getVisible();
  const max = Math.ceil(cards.length / vis);
  for (let i = 0; i < max; i++) {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Go to slide ${i + 1}`);
    d.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(d);
  }
}

function goTo(idx) {
  const vis  = getVisible();
  const max  = Math.ceil(cards.length / vis);
  current    = (idx + max) % max;
  const gap  = 24;
  const cardW = track.offsetWidth / vis;
  track.style.transform = `translateX(-${current * cardW * vis + gap * current * vis / vis}px)`;
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
}

function startAuto() { autoSlide = setInterval(() => goTo(current + 1), 5000); }
function stopAuto()  { clearInterval(autoSlide); }

document.getElementById('nextReview')?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });
document.getElementById('prevReview')?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });

window.addEventListener('resize', () => { buildDots(); goTo(0); });
buildDots();
startAuto();

/* ── GALLERY LIGHTBOX ───────────────────────────────────── */
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const src = item.querySelector('img').src;
    const alt = item.querySelector('img').alt;
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});
function closeLightbox() {
  lightbox.classList.remove('open');
  lightboxImg.src = '';
  document.body.style.overflow = '';
}
lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

/* ── RESERVATION FORM ───────────────────────────────────── */
const form  = document.getElementById('reservationForm');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');

// Set min date to today
const dateInput = document.getElementById('date');
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
}

function showToast(msg, success = true) {
  toastMsg.textContent = msg;
  const icon = toast.querySelector('i');
  icon.className = success ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
  icon.style.color = success ? '#27ae60' : '#e74c3c';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

form?.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;
  const required = form.querySelectorAll('[required]');
  required.forEach(field => {
    field.classList.remove('error');
    if (!field.value.trim()) { field.classList.add('error'); valid = false; }
  });
  if (!valid) { showToast('Please fill in all required fields.', false); return; }
  const email = form.querySelector('#email');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    email.classList.add('error');
    showToast('Please enter a valid email address.', false);
    return;
  }
  // Simulate success
  const submitBtn = form.querySelector('[type="submit"]');
  submitBtn.textContent = 'Confirming…';
  submitBtn.disabled = true;
  setTimeout(() => {
    submitBtn.innerHTML = 'Confirm Reservation <i class="fas fa-arrow-right"></i>';
    submitBtn.disabled = false;
    form.reset();
    showToast('🎉 Reservation confirmed! We\'ll email you shortly.');
  }, 1500);
});

/* ── INPUT FOCUS MICRO-INTERACTION ─────────────────────── */
document.querySelectorAll('.form-group input, .form-group select, .form-group textarea').forEach(el => {
  el.addEventListener('focus', () => el.classList.add('focused'));
  el.addEventListener('blur',  () => el.classList.remove('focused'));
  el.addEventListener('input', () => el.classList.remove('error'));
});

/* ── SMOOTH SCROLL FOR ANCHOR LINKS ─────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
  });
});

console.log('🍽️ Aurum Restaurant — Loaded successfully');
