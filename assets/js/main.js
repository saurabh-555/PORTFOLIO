'use strict';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Theme toggle */
const themeBtn = document.querySelector('[data-theme-toggle]');

function syncThemeButton() {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  themeBtn.setAttribute('aria-label', `Switch to ${next} theme`);
}

if (themeBtn) {
  syncThemeButton();
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: theme lasts for this page view */ }
    syncThemeButton();
  });
}

/* Mobile navigation */
const nav = document.querySelector('.nav');
const navToggle = document.querySelector('[data-nav-toggle]');

function setNav(open) {
  nav.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (nav && navToggle) {
  navToggle.addEventListener('click', () => setNav(navToggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); navToggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !navToggle.contains(e.target)) setNav(false);
  });
}

/* Header state and scroll progress, batched to one update per frame */
const header = document.querySelector('[data-header]');
const progress = document.querySelector('[data-progress]');
let ticking = false;

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  progress.style.setProperty('--progress', ratio.toFixed(4));
  header.classList.toggle('is-scrolled', window.scrollY > 8);
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

/* Active nav link for the section in view */
const navLinks = new Map(
  [...document.querySelectorAll('.nav__link')].map((a) => [a.getAttribute('href').slice(1), a])
);

const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link, id) => {
      const active = id === entry.target.id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });

navLinks.forEach((_, id) => {
  const section = document.getElementById(id);
  if (section) spy.observe(section);
});

/* Scroll reveal with a small stagger between siblings */
const reveals = document.querySelectorAll('.reveal');

if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  reveals.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.setProperty('--delay', `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
    revealer.observe(el);
  });
}

/* Count-up numbers */
function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion || !target) return;
  const start = performance.now();
  const duration = 1400;
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counter = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    countUp(entry.target);
    obs.unobserve(entry.target);
  });
}, { threshold: 0.6 });

document.querySelectorAll('[data-count]').forEach((el) => counter.observe(el));

/* Terminal test run: lines appear one by one; the text is always in the DOM for screen readers. */
const terminal = document.querySelector('[data-terminal]');
let runTimers = [];

function runTerminal() {
  if (!terminal || reduceMotion) return;
  runTimers.forEach(clearTimeout);
  runTimers = [];
  const lines = [...terminal.querySelectorAll('.t-line')];
  lines.forEach((l) => l.classList.remove('is-shown'));
  terminal.classList.add('is-running');
  lines.forEach((line, i) => {
    const delay = i < 2 ? i * 450 : 900 + (i - 2) * 260;
    runTimers.push(setTimeout(() => line.classList.add('is-shown'), delay));
  });
  runTimers.push(setTimeout(() => terminal.classList.remove('is-running'), 900 + lines.length * 260 + 300));
}

if (terminal) {
  const termObserver = new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { runTerminal(); obs.disconnect(); }
  }, { threshold: 0.4 });
  termObserver.observe(terminal);
  terminal.querySelector('[data-terminal-rerun]').addEventListener('click', runTerminal);
}

/* Experience "show all" toggles */
document.querySelectorAll('[data-more]').forEach((btn) => {
  const list = document.getElementById(btn.getAttribute('aria-controls'));
  const label = btn.textContent;
  list.classList.add('is-collapsed');
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    list.classList.toggle('is-collapsed', expanded);
    btn.textContent = expanded ? label : 'Show less';
  });
});

/* Copy email */
const toast = document.querySelector('[data-toast]');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      showToast('Email copied to clipboard');
    } catch (e) {
      showToast(btn.dataset.copy);
    }
  });
});

/* Email links open Gmail (or the mail app) and also copy the address,
   so a visitor gets it even when pop-ups or mailto handlers are blocked. */
document.querySelectorAll('[data-email]').forEach((link) => {
  link.addEventListener('click', () => {
    const address = link.dataset.email;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(address)
        .then(() => showToast(`Email copied: ${address}`))
        .catch(() => showToast(address));
    } else {
      showToast(address);
    }
  });
});

/* Pointer-following highlight on cards (fine pointers only) */
if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* Footer year */
const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());
