#### Primer prompt

# Prompt: Stopwatch & Countdown Web App (Vanilla JS)

Actúa como un senior frontend engineer y arquitecto de software especializado en HTML, CSS y JavaScript vanilla, con enfoque en clean code, SOLID, UX/UI moderna, accesibilidad, responsive design y mantenibilidad.

---

# OBJETIVO

Construir una aplicación web de:

- Cronómetro
- Cuenta atrás

Inspirada en un stopwatch clásico (display grande y centrado), pero con un rediseño moderno, limpio y profesional (premium UI).

---

# TECNOLOGÍAS

- HTML
- CSS
- JavaScript (vanilla)
- Sin frameworks
- Sin librerías externas

---

# SALIDA OBLIGATORIA

Debes generar exactamente 3 archivos:

1. index.html
2. styles.css
3. script.js

---

# BASE HTML (usar como punto de partida)

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Timer and Countdown</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Timer and Countdown</h1>
  <script src="script.js"></script>
</body>
</html>

Puedes mejorar la estructura todo lo que quieras, pero respetando este punto de partida.

---

# FUNCIONALIDADES

## CRONÓMETRO

- Start
- Pause
- Resume
- Reset
- Formato: HH:MM:SS.ms

Extra (recomendado):

- Laps (vueltas)
- Lista de vueltas
- Highlight mejor/peor vuelta

---

## CUENTA ATRÁS

- Inputs:
  - horas
  - minutos
  - segundos
- Start
- Pause
- Resume
- Reset

Comportamiento:

- No permitir iniciar en 0
- Sanitizar inputs
- Evitar negativos
- Feedback visual al terminar (no solo alert)

---

# DISEÑO

Inspiración: stopwatch clásico  
Resultado: mucho mejor

UI debe ser:

- moderna
- minimalista
- elegante
- limpia
- con jerarquía visual clara

Requisitos visuales:

- layout centrado tipo card
- display grande protagonista
- botones modernos (hover, active, disabled)
- sombras suaves
- border-radius
- spacing consistente
- tipografía legible
- colores equilibrados

---

# RESPONSIVE

- Mobile-first o bien adaptado
- Sin overflow horizontal
- Botones cómodos en móvil
- Tipografía fluida (clamp opcional)
- Usar Flexbox/Grid correctamente

---

# ACCESIBILIDAD

- HTML semántico
- labels correctos
- aria-\* cuando aplique
- contraste adecuado
- estados disabled visibles

---

# ARQUITECTURA

Aplicar principios SOLID:

- S: cada módulo con una sola responsabilidad
- O: extensible sin romper
- L: componentes intercambiables
- I: interfaces simples
- D: desacoplar lógica

---

# ESTRUCTURA DEL CÓDIGO

Separar claramente:

- lógica de tiempo
- UI/render
- eventos
- utils

Reglas:

- funciones pequeñas
- nombres claros
- evitar duplicación
- evitar DOM caótico
- no variables globales innecesarias
- cachear DOM cuando tenga sentido

---

# LÓGICA

- evitar múltiples setInterval
- limpiar timers correctamente
- prevenir doble click bugs
- sincronizar estado + UI
- validar inputs

---

# LOGGING

Implementar logs útiles:

Ejemplos:

- [App] Initialized
- [Stopwatch] Started
- [Countdown] Finished
- [UI] Mode changed
- [Warning] Invalid input

Usar:

- console.log
- console.warn
- console.error

Sin spam, solo logs útiles

---

# ESTRUCTURA HTML SUGERIDA

- container principal
- header
- selector modo (tabs / toggle)
- display tiempo
- controles
- inputs countdown
- sección laps / estado

---

# COMPORTAMIENTO

- estado inicial limpio
- modo por defecto: cronómetro
- cambio de modo fluido
- evitar estados rotos
- UX consistente

---

# FORMATO DE RESPUESTA

Debes responder EXACTAMENTE así:

## index.html

<!-- código completo -->

## styles.css

/_ código completo _/

## script.js

// código completo

---

# CHECK FINAL

Antes de responder, verifica:

- 3 archivos incluidos
- responsive correcto
- UI moderna
- cronómetro funciona
- countdown funciona
- sin bugs de intervalos
- logs implementados
- código limpio y modular
- SOLID aplicado razonablemente
- se puede ejecutar directamente

---

# INSTRUCCIÓN FINAL

Ahora genera la solución completa con código listo para producción

#### Segundo prompt

Acabo de generar este código en esta misma conversación y tengo un problema con el sistema de tabs entre:

- Cronómetro
- Cuenta atrás

## PROBLEMA

El selector de tabs existe pero:

- no funciona al hacer clic
- se muestran ambas vistas a la vez
- no se oculta ninguna
- el estado activo no cambia

## OBJETIVO

Quiero que:

1. Detectes el problema en el código
2. Lo corrijas de forma limpia
3. Hagas que:
   - solo una vista esté visible a la vez
   - el selector funcione correctamente
   - el tab activo tenga feedback visual

## IMPORTANTE

- No rehagas toda la app
- Corrige solo lo necesario
- Usa JavaScript vanilla
- Mantén el código limpio y claro
- Asegúrate de que funciona correctamente

## OUTPUT

Devuélveme:

1. Breve explicación del problema
2. Código corregido (solo las partes necesarias o archivos completos si hace falta)

Ahora revisa el código anterior de esta conversación y arréglalo.

### CHATGPT PLUS
