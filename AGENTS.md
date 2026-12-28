# AGENTS.md — TM S.A. · Toyota Misiones (Web Interactiva)

Guía de identidad visual, arquitectura técnica y reglas de producción para la reversión interactiva de **TM S.A. — Concesionario Oficial Toyota en Misiones** (`https://tmsa.com.ar/`).

## 1. Identidad y Paleta de Color

| Token | Valor | Uso principal |
| :--- | :--- | :--- |
| **Obsidiana / Fondo Oscuro** | `#0B0C0E` | Fondo base del showroom 3D, superficies nocturnas y contraste principal |
| **Rojo Toyota (Acento)** | `#EB0A1E` | CTAs primarios (`Contactar`, indicadores activos, acentos de marca) |
| **Claro / Superficie Día** | `#F5F6F8` | Tipografía clara sobre fondos oscuros, detalles de alto contraste y modo claro |
| **Glassmorphism** | `bg-[#0B0C0E]/55 backdrop-blur-xl border border-white/15` | Tarjetas flotantes del HUD, header, controles de pintura y barras interactivas |

- **Referencia visual principal:** `references/image_6495d4.jpg` (composición de showroom automotriz a pantalla completa con header flotante, rail izquierdo numerado `01`–`04` en *glassmorphism* con bordes `border-white/15`, y panel interactivo derecho/inferior de pintura, animación y cotización).
- **Tipografía:** Sans-serif geométrica de alta precisión (Space Grotesk / Plus Jakarta Sans para titulares técnicos e Inter para UI y datos), con escala fluida (`clamp()`) y unidades de viewport dinámicas (`100dvh`).

## 2. Datos Oficiales del Concesionario (TM S.A.)

- **Razón social / Marca:** TM S.A. | Concesionario Oficial Toyota en Misiones
- **Web oficial:** `https://tmsa.com.ar/`
- **Teléfono general:** `0810-555-8672`
- **Sucursales:**
  - **Posadas (Casa Central):** Av. Uruguay Nº 5550 (CP 3300), Posadas, Misiones.
  - **Eldorado:** Av. San Martín (E) Nº 2554, Km 10 (CP 3380), Eldorado, Misiones.

## 3. Reglas del Modelo 3D (`public/models/hilux_2027.glb`)

- **Asset principal:** `public/models/hilux_2027.glb` (comprimido con `KHR_draco_mesh_compression`, `KHR_materials_clearcoat` y `KHR_materials_emissive_strength`).
- **Carga obligatoria:** `GLTFLoader` + `DRACOLoader` (decodificadores Draco servidos localmente desde `public/draco/` para evitar fallos de red/CORS y garantizar carga instantánea).
- **Posicionamiento y orientación:**
  - Las 4 ruedas (`Rueda_FL`, `Rueda_FR`, `Rueda_RL`, `Rueda_RR`) deben apoyar exactamente en `Y = 0.0` usando cálculo de `Box3` sobre los neumáticos (`Neumatico_*`) con `<ContactShadows />` suaves en `Y = 0.001`.
  - Frente orientado hacia `+Z`.
- **Materiales protegidos:**
  - El selector de pintura oficial debe modificar **exclusivamente** el material `body_paint` (`color` + ajuste sutil de `metalness`/`roughness`/`clearcoat` según acabado perlado/metalizado/sólido).
  - **Nunca** alterar `Parrilla_Frontal`, `Grille_Logo_Dark`, `badge_img` ni las letras `TOYOTA`.
- **Colores oficiales Hilux 2027:**
  - Gris Ceniza (`#4A4E54`)
  - Súper Blanco (`#F2F3F5`)
  - Blanco Perlado (`#E5E4DF`)
  - Plata Metalizado (`#A8ADB3`)
  - Negro Mica (`#141619`)
  - Rojo Metalizado (`#9E1B22`)
- **Animación de compuerta:** `Porton_Trasero` animado suavemente con GSAP (`rotation.x` de `0` a `-1.48` rad).
- **Iluminación PBR Día / Noche:**
  - Día: `<Environment preset="sunset" />` + luces cálidas direccionales de estudio/exterior.
  - Noche: `<Environment preset="night" />` + incremento animado de `emissiveIntensity` en `front_light_emissive`, `red_emissive`, `indicator` y `bulp`.

## 4. Stack y Estándares de Desarrollo

- **Framework:** Next.js (App Router, TypeScript) + Tailwind CSS.
- **3D & Animación:** Three.js, `@react-three/fiber`, `@react-three/drei`, `gsap`.
- **Accesibilidad y Diseño Responsivo:**
  - Landmarks semánticos (`<header>`, `<nav>`, `<main>`, `<aside>`), un único `<h1>`, botones nativos con `aria-pressed` y navegación por teclado en toolbars (`role="toolbar"`).
  - Respetar `prefers-reduced-motion`, usar unidades dinámicas (`dvh`/`dvw`) y asegurar legibilidad y operatividad tanto en escritorio como en móvil (`375px`).
- **Alcance por fases:**
  - **Fase 1:** Exclusivamente Hero / Showroom 3D interactivo. No construir el resto de las secciones de la web hasta validar Fase 1.
