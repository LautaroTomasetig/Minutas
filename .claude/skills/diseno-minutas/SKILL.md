---
name: diseno-minutas
description: Guía de diseño visual de Minutas (colores, tipografía, logo, pantallas, ilustraciones, animaciones). Usala al crear o modificar componentes, estilos, páginas o el PDF de la minuta.
---

# Diseño de Minutas

Mobile first, amigable y simple. Toda la app gira en torno a la pantalla de grabación: panel naranja arriba (o a la izquierda en desktop), contenido sobre blanco abajo y la acción principal siempre visible, sin scrollear.

## Colores

Usar siempre las variables de `app/globals.css`; no hardcodear colores nuevos sin agregarlos ahí.

| Variable | Valor | Uso |
|---|---|---|
| `--bg` | `#f8f9fb` | Fondos suaves (tarjetas de opción, vacíos) |
| `--paper` | `#fff` | Fondo de la app y tarjetas |
| `--ink` | `#202b39` | Texto principal; bloques oscuros: opción seleccionada (`.source-option[aria-pressed]`), acción fuerte no principal (`.button.dark`, p. ej. "Cancelar procesamiento"), botón de la bienvenida. No usarlo en las acciones principales: esas van en naranja. |
| `--muted` | `#647184` | Texto secundario |
| `--line` | `#e4e8ed` | Bordes y separadores |
| `--accent` | `#d85736` | Naranja de marca: paneles, botones principales |
| `--accent-soft` | `#fff1eb` | Estados seleccionados/activos |
| `--accent-deep` | `#b4432a` | Hover y profundidad en ilustraciones y onda |
| `--icon-soft` | `#b9c0c8` | Íconos secundarios / pendientes |
| `--navy` | `#243b50` | Bloques oscuros |
| `--green` | `#23725b` | Éxito / etapas completadas |

## Tipografía

- Google Sans en toda la app (`next/font/google`, variable `--font-google-sans`, expuesta como `--font`). Pesos 400 / 500 / 700.
- Títulos de pantalla: 700, sin punto final.
- Formularios: secciones desplegables (`.form-section`, `<details>`) con ícono, resumen de lo cargado y chip de estado (Obligatorio / Opcional / Completo / Revisar). Arrancan plegadas y se abren solas si tienen errores.
- Toque editorial: `.serif` (Georgia itálica), p. ej. "adelante." en la bienvenida.

## Logo

- `public/logo-minutas.png` (1842×439) con `next/image`, fijando solo el alto por CSS (`width: auto`).
- Aparece al inicio (bienvenida) dentro de una píldora blanca sobre naranja. No hay header ni footer.
- Favicon: `app/icon.png` (el cuadrado del logo). PDF: `lib/pdf/logo-minutas.png`, pasado como bytes.
- No recrear el logo con texto o íconos.

## Pantallas (`components/ui/Screen.tsx`)

- Todas las pantallas del flujo usan `<Screen step title hint art back fit>`.
- Pasos reales (puntos funcionales): 1 Datos → 2 Audio (grabar o subir) → 3 Procesamiento → 4 Minuta. El punto activo se estira y anima al avanzar.
- `fit`: la pantalla entra exacta en el alto del viewport (grabación, procesamiento).
- Acción principal: `.sticky-actions` como último hijo del contenido, botón `.button.primary.wide`; acciones secundarias como `.text-button`.
- Desktop (≥960px): panel naranja fijo a la izquierda, contenido a la derecha.

## Ilustraciones y animaciones

- `components/ui/Illustrations.tsx`: line-art blanco (trazo 3.5, puntas redondeadas, estilo lucide) con rellenos `--accent-deep`. Temas: micrófono, formulario, archivo de audio, ondas → documento, minuta lista.
- Animaciones simples: entrada `rise`/`fade-in`, ondas que pulsan, barras que suben y bajan, líneas que se dibujan. La onda de grabación solo se mueve mientras graba.
- Cambio de pantalla: el panel naranja baja (`hero-in`) y los textos y el contenido entran desde la derecha (`screen-in`). `Screen` les pone `key` por pantalla para que la animación se repita en cada paso.
- Micrófono de la bienvenida: cabeza que se balancea, rejilla que late como medidor de nivel, ondas que salen hacia afuera.
- Procesamiento: la etapa activa late y tiene una barra de carga indeterminada (`.processing-bar`).
- Desplegables: se abren y cierran con transición de altura (`::details-content`). Al abrir, la página baja lo justo para mostrar la sección completa sobre el botón fijo.
- La bienvenida siempre entra en el alto de la pantalla; solo se achica la ilustración.
- `prefers-reduced-motion`: las entradas pasan a ser fundidos sin desplazamiento; los loops que indican estado (onda, cargas) siguen funcionando.

## Forma y espaciado

- Radio: tarjetas 16px (`--radius`), botones 14–18px, panel naranja 36px (abajo) / 32px desktop.
- Íconos: `lucide-react`, siempre acompañando textos de acciones y opciones.
- Textos en español rioplatense ("Grabá", "Subí", "Contanos").
