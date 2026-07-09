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
    AlertsSection.astro      # panel de alertas simulado
    MultiCompany.astro
    BeforeAfter.astro        # animación caos → orden
    TrustSection.astro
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

## Placeholders a sustituir por capturas reales

Busca los comentarios `REEMPLAZAR` en el código:

| Dónde | Qué va ahí |
|---|---|
| `Layout.astro` | `public/og-image.png` (1200×630) para compartir en redes |
| `Hero.astro` | El mockup CSS puede sustituirse por una captura real del dashboard |
| `AlertsSection.astro` | Captura real del centro de alertas |

El mockup del hero está hecho en HTML/CSS a propósito: no usa imágenes con
derechos y se anima por piezas. Puedes dejarlo indefinidamente.

## Assets que convendría crear más adelante

1. **Logo Nuxiko definitivo** (SVG) — ahora hay un monograma "N" provisional.
2. **og-image.png** (1200×630) — imagen para compartir en redes sociales.
3. **Capturas reales de la app** — dashboard, parte de trabajo en móvil, centro de alertas, informe.
4. **Favicon multiformato** (`.ico` + `apple-touch-icon.png`) — ahora solo hay SVG.
5. **Vídeo corto o GIF** del flujo "operario rellena parte → encargado valida" para la sección solución.
6. **Iconos de módulos definitivos** si se quiere un set más elaborado que los actuales SVG lineales.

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
