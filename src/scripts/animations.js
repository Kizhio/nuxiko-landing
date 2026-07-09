/* ============================================================
   Nuxiko — Animaciones GSAP
   Principios:
   - Los elementos son visibles por defecto: usamos gsap.from(),
     así que si este script no carga, la web se ve completa.
   - prefers-reduced-motion desactiva TODO.
   - Suave y corto: nada de fuegos artificiales.
   ============================================================ */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power2.out', duration: 0.7 });

  initHero();
  initReveals();
  initModuleLines();
  initAlertsPanel();
  initBeforeAfter();
  initCounters();
  initParallax();
  initTilt();
}

/* ---------- Hero: entrada escalonada + tarjetas flotando ---------- */
function initHero() {
  const tl = gsap.timeline({ delay: 0.1 });

  tl.from('[data-hero="kicker"]', { y: 16, opacity: 0 })
    .from('[data-hero="line"]', { y: 32, opacity: 0, stagger: 0.12 }, '-=0.4')
    .from('[data-hero="sub"]', { y: 24, opacity: 0 }, '-=0.4')
    .from('[data-hero="ctas"]', { y: 20, opacity: 0 }, '-=0.45')
    .from('[data-hero="note"]', { opacity: 0, duration: 0.5 }, '-=0.35')
    .from(
      '[data-hero="mockup"]',
      { y: 40, opacity: 0, scale: 0.97, duration: 0.9 },
      '-=0.6'
    )
    .from('[data-float]', { y: 14, opacity: 0, stagger: 0.15, duration: 0.5 }, '-=0.4');

  // Flotación sutil continua de las tarjetas (3-5 px, muy lenta)
  document.querySelectorAll('[data-float]').forEach((card, i) => {
    gsap.to(card, {
      y: i % 2 === 0 ? -5 : 5,
      duration: 2.6 + i * 0.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 1.5,
    });
  });
}

/* ---------- Revelado genérico al hacer scroll ----------
   [data-reveal] suelto: fade+up individual.
   Dentro de [data-reveal-group]: stagger entre hermanos. */
function initReveals() {
  document.querySelectorAll('[data-reveal-group]').forEach((group) => {
    const items = group.querySelectorAll(':scope [data-reveal]');
    gsap.from(items, {
      y: 24,
      opacity: 0,
      stagger: 0.08,
      scrollTrigger: {
        trigger: group,
        start: 'top 82%',
        once: true,
      },
    });
  });

  // Reveals sueltos (que no están dentro de un grupo)
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.closest('[data-reveal-group]')) return;
    gsap.from(el, {
      y: 24,
      opacity: 0,
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      },
    });
  });
}

/* ---------- Líneas doradas del grid de módulos ---------- */
function initModuleLines() {
  const lines = document.querySelectorAll('.modules-lines [data-line]');
  if (!lines.length) return;

  lines.forEach((line) => {
    const length = line.getTotalLength();
    gsap.fromTo(
      line,
      { strokeDasharray: length, strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        duration: 1.4,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: '.modules-lines',
          start: 'top 75%',
          once: true,
        },
      }
    );
  });
}

/* ---------- Panel de alertas: llegan una a una ---------- */
function initAlertsPanel() {
  const items = document.querySelectorAll('[data-alert]');
  if (!items.length) return;

  gsap.from(items, {
    x: 28,
    opacity: 0,
    duration: 0.55,
    stagger: 0.22,
    scrollTrigger: {
      trigger: '.alerts__panel',
      start: 'top 75%',
      once: true,
    },
  });
}

/* ---------- Antes/Después: caos que se agita, orden que encaja ---------- */
function initBeforeAfter() {
  const chaos = document.querySelectorAll('[data-chaos]');
  const order = document.querySelectorAll('[data-order]');
  if (!chaos.length && !order.length) return;

  // El caos entra desordenado, con rotaciones extra que luego "se asientan"
  gsap.from(chaos, {
    y: 30,
    opacity: 0,
    rotation: () => gsap.utils.random(-7, 7),
    stagger: 0.09,
    scrollTrigger: {
      trigger: '#antes-despues',
      start: 'top 70%',
      once: true,
    },
  });

  // El orden encaja alineado, con un pelín de retraso respecto al caos
  gsap.from(order, {
    y: 18,
    opacity: 0,
    stagger: 0.1,
    delay: 0.35,
    scrollTrigger: {
      trigger: '#antes-despues',
      start: 'top 70%',
      once: true,
    },
  });
}

/* ---------- Contadores suaves ---------- */
function initCounters() {
  document.querySelectorAll('[data-counter]').forEach((el) => {
    const target = parseInt(el.dataset.counter ?? '0', 10);
    const state = { value: 0 };

    gsap.to(state, {
      value: target,
      duration: 1.2,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
      onUpdate: () => {
        el.textContent = String(Math.round(state.value));
      },
    });
  });
}

/* ---------- Tilt 3D en tarjetas [data-tilt] ----------
   La tarjeta se inclina hacia el cursor: ratón a la derecha → el lado
   derecho se hunde; ratón arriba → el lado superior se hunde.
   Solo en dispositivos con puntero real (nada en táctiles). */
function initTilt() {
  if (window.matchMedia('(hover: none)').matches) return;

  const MAX_TILT = 8; // grados — sutil, nada de tarjetas mareantes

  document.querySelectorAll('[data-tilt]').forEach((card) => {
    gsap.set(card, { transformPerspective: 700 });

    // quickTo reutiliza el mismo tween: suave y barato en cada mousemove
    const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power2.out' });
    const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power2.out' });
    const lift = gsap.quickTo(card, 'y', { duration: 0.45, ease: 'power2.out' });

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      rotY(px * MAX_TILT);
      rotX(-py * MAX_TILT);
      lift(-4);
    });

    card.addEventListener('mouseleave', () => {
      rotY(0);
      rotX(0);
      lift(0);
    });
  });
}

/* ---------- Parallax muy ligero (solo decoración, nunca texto) ---------- */
function initParallax() {
  const bg = document.querySelector('.hero__bg');
  if (!bg) return;

  gsap.to(bg, {
    y: 60,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2,
    },
  });
}
