# Forja: dirección visual

El sistema completo («hierro y tiza») está en `docs/DISENO.md` §9; aquí, lo esencial y lo que cambió el 2026-12-07.

**Idea:** deportivo y contundente, como una sala de pesas: números grandes y estrechos, títulos anchos y gruesos
(Archivo variable), superficies sobrias y **un solo color que significa «actúa ahora»** (ascua). Referencias: Nike
(contraste tipográfico extremo, una acción clara) y Raycast (superficies oscuras con filetes finos).

## Tokens (en `src/index.css`)

| Token | Grafito (oscuro, por defecto) | Tiza (claro) | Uso |
|---|---|---|---|
| `--bg` | `#202326` | `#ecedea` | fondo |
| `--surface` | `#2a2e32` | `#fafaf8` | bloques que agrupan |
| `--ink` | `#ecedea` | `#1d2125` | texto |
| `--steel` | `#a1a8ae` | `#5f666d` | texto secundario, iconos |
| `--rule` | `#3b4045` | `#d3d6d2` | filetes, raíl de la línea temporal |
| `--ember` | `#f26b2a` | `#c8450c` | solo «actúa ahora»: lo siguiente, empezar, descanso entre series |
| `--done` | `#57b97f` | `#2f7d4f` | hecho (serie, paso del día) |
| `--exp` | `#7ea6ec` | `#2a56a6` | solo la capa de juego (EXP, nivel) |

- Tipografía: Archivo variable. Títulos `font-stretch: 125%`, 800; cifras `font-stretch: 72–75%`, 700–800, tabulares.
- Radios: 6 / 10 / 14 / 20 px. Áreas táctiles ≥ 44 px. Tema por defecto: **grafito** (cambia en Herramientas → Apariencia).

## «Hoy» (2026-12-07)
1. Cabecera: fecha pequeña y «Hoy» en grande. La etiqueta del tipo de día solo aparece si lo elegiste o ya hay algo registrado.
2. **Lo siguiente** (`.next`): el único bloque con el filo ascua. Te toca / entreno en curso (botón ascua) o, si ya entrenaste
   o marcaste descanso, versión tranquila con filo gris (proteína que falta, recuperar).
3. **Tu día** (`.timeline`): descanso → creatina → fuerza → cardio → comida → movilidad, con un raíl vertical; los pasos hechos
   se rellenan de verde y el raíl se vuelve verde hasta ellos. El sueño se apunta dentro de su paso y se pliega al completarlo.
4. «Pregunta a tu IA» como fila discreta (superficie con filete) y los últimos 7 días en cifras.
5. Mientras abre la base de datos se ve la estructura (`aria-busy`), nunca una pantalla en blanco.

## Reglas («qué no hacer»)
1. No usar ascua para nada que no sea «actúa ahora»: ni decoración, ni gráficas, ni categorías.
2. No dar un color propio a cada área (fuerza, cardio, comida): se distinguen por el icono.
3. Nada de tarjetas iguales en rejilla: filas con separadores y superficies solo donde agrupan.
4. Sin mayúsculas en etiquetas; las cifras importantes, grandes y estrechas.
5. Una sola cosa grande por pantalla (en Hoy, lo siguiente; en el entreno, el objetivo «kg × reps»).
