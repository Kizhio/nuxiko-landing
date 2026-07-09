# Nuxiko — Landing page

Landing comercial de **Nuxiko**, plataforma SaaS de gestión operativa para empresas de servicios.
Construida con **Astro + GSAP**, sin backend.

## Ejecutar en local

```bash
npm install
npm run dev        # abre http://localhost:4321
```

Otros comandos:

```bash
npm run build      # genera la web estática en dist/
npm run preview    # sirve dist/ en local para revisar el build
```

## Estructura

```
src/
  pages/index.astro          # composición de la página
  layouts/Layout.astro       # <head>, SEO, Open Graph, fuente, script de animaciones
  components/
    Navbar.astro
    Hero.astro               # titular + mockup de dashboard en CSS + tarjetas flotantes
    ProblemSection.astro
    SolutionSection.astro
    RolesSection.astro
    ModulesGrid.astro        # grid 3x3 con líneas doradas animadas
    ScreensCarousel.astro    # carrusel 3D "Así se ve Nuxiko en acción"
    AlertsSection.astro      # panel de alertas simulado
    ProductReal.astro        # foto de campo + móvil con la app + badges
    MultiCompany.astro
    BeforeAfter.astro        # animación caos → orden
    TrustSection.astro       # proceso de trabajo en 5 pasos
    CTA.astro                # mailto configurable (ver abajo)
    Footer.astro
  styles/global.css          # variables, reset, tipografía, botones, utilidades
  scripts/animations.js      # todas las animaciones GSAP
```

## Configuración pendiente

- **Email de contacto**: en `src/components/CTA.astro`, cambia `CONTACT_EMAIL`
  (o sustituye el `mailto:` por un enlace a Calendly, Tally, etc.).
- **Dominio**: en `astro.config.mjs`, cambia `site` por el dominio real
  (afecta a la URL de la imagen Open Graph).

## Imágenes: estructura y qué sustituir

```
public/media/
  workers/        # fotos reales de personas trabajando (vacía: pendiente)
  app/            # capturas reales de la app (vacía: pendiente)
  placeholders/   # placeholders elegantes generados (se pueden publicar)
```

Fotos reales que hay que hacer/subir (formato **WebP, máx 1600 px**,
optimizadas). Al subirlas, cambia el `src` correspondiente y borra el
placeholder si ya no se usa:

| Archivo esperado | Sección | Formato | Estado |
|---|---|---|---|
| `media/workers/worker-phone.webp` | ProductReal ("donde pasan las cosas") | vertical 4:5, ~1080×1350 | ⏳ usa `placeholders/worker-phone.webp` |
| `media/workers/foreman-tablet.webp` | TrustSection | horizontal 3:2, ~1440×960 | ⏳ usa `placeholders/foreman-tablet.webp` |
| `media/workers/van-material.webp` | libre (Problem/BeforeAfter) | horizontal 3:2 | ⏳ placeholder disponible |
| `media/app/*.webp` (8 pantallas) | ScreensCarousel | 16:10.5, ~1280×840 | ⏳ mockups CSS temporales |
| `media/app/movil-parte.webp` | ProductReal (overlay móvil) | vertical 9:19 | ⏳ mockup CSS temporal |

Busca los comentarios `REEMPLAZAR POR CAPTURA REAL` / `REEMPLAZAR POR FOTO REAL`
en el código: marcan el punto exacto donde enchufar cada imagen. Todas las
`<img>` llevan `loading="lazy"`, `width`/`height` y recorte `object-fit`.

Reglas: nada de stock genérico, nada de imágenes con derechos, y las capturas
reales no deben mostrar datos sensibles (usar datos de demo).

Los mockups CSS (hero, carrusel, móvil) no usan imágenes con derechos y se
animan por piezas: se pueden dejar indefinidamente.

## Paleta

| Uso | Valor |
|---|---|
| Fondo | `#0a0a0b` |
| Fondo alterno | `#111113` |
| Tarjetas | `#18181b` |
| Texto | `#f4f2ed` |
| Texto secundario | `#9c9a94` |
| Dorado (acento) | `#c9a24b` |
| Dorado claro | `#e3c87e` |

Regla de oro: el dorado es **solo acento** (botones, líneas, iconos, badges).
Nada de morados ni azules dominantes.

## Animaciones

Todas en `src/scripts/animations.js`, con dos garantías:

- **`prefers-reduced-motion: reduce` desactiva todo.**
- Se usa `gsap.from()` sobre elementos visibles por defecto: si el script
  no carga, la web se ve completa igualmente.
