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
  initHeroScene();
  initScreensCarousel();
  initReveals();
  initModuleLines();
  initAlertsPanel();
  initBeforeAfter();
  initCounters();
  initParallax();
  initTilt();
  initCardGlow();
  initStatusCycle();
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
    .from('.hero [data-float]', { y: 14, opacity: 0, stagger: 0.15, duration: 0.5 }, '-=0.4');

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

/* ---------- Hero: tilt 3D del mockup + parallax de tarjetas ----------
   El ratón sobre el hero inclina suavemente el mockup (máx 5°) y desplaza
   las tarjetas flotantes según su data-depth: más depth = más recorrido,
   lo que crea la sensación de capas a distinta distancia.
   Solo con puntero real; en táctil no existe. */
function initHeroScene() {
  if (window.matchMedia('(hover: none)').matches) return;

  const scene = document.querySelector('[data-hero-scene]');
  const mockup = document.querySelector('[data-hero-tilt]');
  if (!scene || !mockup) return;

  const MAX_TILT = 5;
  const rotX = gsap.quickTo(mockup, 'rotationX', { duration: 0.6, ease: 'power2.out' });
  const rotY = gsap.quickTo(mockup, 'rotationY', { duration: 0.6, ease: 'power2.out' });

  const cards = [...scene.querySelectorAll('[data-float]')].map((card) => ({
    depth: parseFloat(card.dataset.depth ?? '20'),
    x: gsap.quickTo(card, 'x', { duration: 0.8, ease: 'power2.out' }),
  }));

  const hero = document.querySelector('.hero');
  hero.addEventListener('mousemove', (e) => {
    const r = scene.getBoundingClientRect();
    const px = (e.clientX - (r.left + r.width / 2)) / r.width;
    const py = (e.clientY - (r.top + r.height / 2)) / r.height;
    rotY(gsap.utils.clamp(-MAX_TILT, MAX_TILT, px * MAX_TILT * 2));
    rotX(gsap.utils.clamp(-MAX_TILT, MAX_TILT, -py * MAX_TILT * 2));
    cards.forEach((c) => c.x(px * c.depth * -1));
  });

  hero.addEventListener('mouseleave', () => {
    rotX(0);
    rotY(0);
    cards.forEach((c) => c.x(0));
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

/* ---------- Carrusel 3D "Así se ve Nuxiko en acción" ----------
   Solo en pantallas anchas: convierte la fila con scroll nativo en un
   coverflow 3D (tarjeta central plana, laterales inclinadas). En móvil
   y con prefers-reduced-motion nunca se activa: queda el scroll-snap /
   grid definido en CSS, que funciona sin este código. */
function initScreensCarousel() {
  const section = document.querySelector('.screens');
  if (!section) return;

  const track = section.querySelector('[data-screens-track]');
  const cards = [...section.querySelectorAll('[data-scr-card]')];
  const controls = section.querySelector('[data-screens-controls]');
  const prevBtn = section.querySelector('[data-screens-prev]');
  const nextBtn = section.querySelector('[data-screens-next]');
  const dots = [...section.querySelectorAll('[data-screens-dot]')];
  const live = section.querySelector('[data-screens-live]');
  if (!track || !cards.length) return;

  const wide = window.matchMedia('(min-width: 960px)');
  let active = 0;
  let mode = null; // 'coverflow' (escritorio) | 'snap' (móvil, scroll nativo)

  const SPACING = 250; // px entre tarjetas laterales
  const TILT = 32; // grados de inclinación de las laterales

  function updateUI() {
    dots.forEach((dot, i) => dot.setAttribute('aria-selected', String(i === active)));
    prevBtn.disabled = active === 0;
    nextBtn.disabled = active === cards.length - 1;
    if (live) {
      const title = cards[active].getAttribute('aria-label') ?? '';
      live.textContent = `Pantalla ${active + 1} de ${cards.length}. ${title}`;
    }
  }

  /* --- Modo coverflow (escritorio) --- */
  function renderCoverflow(animate = true) {
    cards.forEach((card, i) => {
      const off = i - active;
      const abs = Math.abs(off);
      gsap.to(card, {
        x: off * SPACING,
        z: abs === 0 ? 0 : -180 - abs * 60,
        rotationY: off === 0 ? 0 : off < 0 ? TILT : -TILT,
        scale: off === 0 ? 1 : 0.86,
        autoAlpha: abs > 2 ? 0 : off === 0 ? 1 : 0.55,
        zIndex: 10 - abs,
        duration: animate ? 0.65 : 0,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      card.classList.toggle('is-active', i === active);
      card.setAttribute('aria-hidden', abs > 2 ? 'true' : 'false');
    });
    updateUI();
  }

  /* --- Modo snap (móvil): scroll nativo + tarjeta central destacada --- */
  function centerOf(card) {
    return card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
  }

  function scrollToCard(i) {
    track.scrollTo({ left: centerOf(cards[i]), behavior: 'smooth' });
  }

  let rafId = 0;
  function onSnapScroll() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best !== active) {
        active = best;
        cards.forEach((card, i) => card.classList.toggle('is-snap', i === active));
        updateUI();
      }
    });
  }

  function goTo(i) {
    active = gsap.utils.clamp(0, cards.length - 1, i);
    if (mode === 'coverflow') renderCoverflow();
    else scrollToCard(active);
  }

  function setMode(next) {
    if (mode === next) return;

    // limpiar el modo anterior
    section.classList.remove('is-coverflow', 'is-snap-mode');
    track.removeEventListener('scroll', onSnapScroll);
    cards.forEach((card) => {
      gsap.set(card, { clearProps: 'all' });
      card.classList.remove('is-active', 'is-snap');
      card.removeAttribute('aria-hidden');
    });

    mode = next;
    controls.hidden = false;

    if (mode === 'coverflow') {
      section.classList.add('is-coverflow');
      renderCoverflow(false);
    } else {
      section.classList.add('is-snap-mode');
      track.addEventListener('scroll', onSnapScroll, { passive: true });
      cards[active].classList.add('is-snap');
      scrollToCard(active);
      updateUI();
    }
  }

  prevBtn.addEventListener('click', () => goTo(active - 1));
  nextBtn.addEventListener('click', () => goTo(active + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  // Clic en una tarjeta lateral → navegar hasta ella (solo coverflow)
  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (mode === 'coverflow' && i !== active) goTo(i);
    });
  });

  // Teclado sobre el escenario
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
  });

  // Arrastre con ratón en coverflow (en snap ya hay scroll nativo)
  let dragX = null;
  track.addEventListener('pointerdown', (e) => { if (mode === 'coverflow') dragX = e.clientX; });
  window.addEventListener('pointerup', (e) => {
    if (mode !== 'coverflow' || dragX === null) return;
    const delta = e.clientX - dragX;
    dragX = null;
    if (Math.abs(delta) > 40) goTo(active + (delta < 0 ? 1 : -1));
  });

  const sync = () => setMode(wide.matches ? 'coverflow' : 'snap');
  wide.addEventListener('change', sync);
  sync();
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

/* ---------- Antes/Después: caos → flecha dorada → orden ----------
   Una sola timeline encadenada: el caos entra desordenado y se asienta,
   la flecha dorada se dibuja conectando ambos lados, y el orden encaja
   alineado justo después. Secuencia narrativa, no efectos sueltos. */
function initBeforeAfter() {
  const chaos = document.querySelectorAll('[data-chaos]');
  const order = document.querySelectorAll('[data-order]');
  const arrow = document.querySelector('.ba__arrow path');
  if (!chaos.length && !order.length) return;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#antes-despues',
      start: 'top 70%',
      once: true,
    },
  });

  tl.from(chaos, {
    y: 36,
    opacity: 0,
    rotation: () => gsap.utils.random(-10, 10),
    stagger: 0.08,
    duration: 0.55,
  });

  if (arrow) {
    const len = arrow.getTotalLength();
    tl.fromTo(
      arrow,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 0.55, ease: 'power1.inOut' },
      '-=0.15'
    );
  }

  tl.from(
    order,
    { y: 18, opacity: 0, stagger: 0.09, duration: 0.5 },
    '-=0.15'
  );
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

/* ---------- Brillo radial que sigue al cursor en las .card ----------
   Un solo listener delegado: actualiza dos variables CSS por tarjeta.
   El gradiente lo pinta .card::after en global.css. */
function initCardGlow() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
}

/* ---------- Mockup del hero: un estado que evoluciona ----------
   El badge marcado con data-cycle pasa por pendiente → asignado → validado
   despacio (4 s por paso), como si el trabajo avanzara solo. */
function initStatusCycle() {
  const badge = document.querySelector('[data-cycle]');
  if (!badge) return;

  const states = [
    { text: 'Pendiente', cls: 'mockup__badge--warn' },
    { text: 'Asignado', cls: 'mockup__badge--warn' },
    { text: 'Validado', cls: 'mockup__badge--ok' },
  ];
  let i = 0;

  setInterval(() => {
    gsap.to(badge, {
      opacity: 0,
      duration: 0.28,
      onComplete: () => {
        i = (i + 1) % states.length;
        badge.textContent = states[i].text;
        badge.classList.remove('mockup__badge--warn', 'mockup__badge--ok');
        badge.classList.add(states[i].cls);
        gsap.to(badge, { opacity: 1, duration: 0.28 });
      },
    });
  }, 4000);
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
