---
name: accessibility
description: "Analiza y revisa interfaces web con WCAG 2.2 nivel AA como objetivo. Úsala al diseñar, implementar o auditar páginas y formularios, especialmente navegación por teclado, foco, contenido dinámico y errores de validación."
---

# Accesibilidad web

## Cuándo usarla

Usa esta skill al definir, implementar o revisar una interfaz web. En Brasaland cubre `uis/website/index.html`, `uis/website/application.html` y todos los recorridos del formulario de empresas.

WCAG 2.2 nivel AA es el objetivo de evaluación, no una certificación ni una garantía de conformidad legal. Evalúa los criterios aplicables al alcance y comunica los límites de las comprobaciones.

## Inputs

- Rutas de las páginas, estilos y scripts que se revisarán.
- Requisitos funcionales, contenido aprobado y estados interactivos esperados.
- Estándar o nivel de conformidad confirmado para el proyecto.
- Herramientas de revisión ya disponibles. No instales dependencias sin aprobación.

Si falta contenido o una decisión funcional que afecte a la accesibilidad, anótala como pendiente; no inventes etiquetas, instrucciones, datos ni comportamiento.

## Procedimiento

1. Identifica páginas, recorridos, estados, controles, contenido visual y requisitos aprobados. Considera los estados inicial, inválido, corregido, cambio de recorrido y éxito.
2. Revisa idioma del documento, título, jerarquía de encabezados, landmarks, estructura semántica y nombres accesibles. Usa ARIA solo cuando HTML nativo no exprese la semántica o el estado requerido.
3. Comprueba las imágenes: cada imagen informativa debe tener texto alternativo que transmita su propósito; las decorativas deben poder ignorarse con `alt=""`. No describas como hecho algo que la imagen no permite confirmar.
4. Recorre todas las páginas y estados usando solo teclado. Comprueba orden de foco, acceso y activación de controles, ausencia de trampas, foco visible y que el foco no quede oculto por contenido fijo.
5. Revisa texto, controles y estados visuales: contraste de texto normal de al menos 4.5:1; texto grande de al menos 3:1; contraste de componentes y estados de interfaz de al menos 3:1 cuando el criterio aplique. No uses solo color para comunicar errores o estados.
6. Comprueba ampliación de texto al 200% y reflujo a 320 píxeles CSS, excepto contenido que requiera disposición bidimensional. Verifica que el contenido no pierda información ni funcionalidad y que no aparezca desplazamiento horizontal innecesario.
7. Revisa formularios: instrucciones y etiquetas visibles, asociación correcta entre `label` y control, grupos con `fieldset`/`legend` cuando corresponda, obligatoriedad expresada en texto y programáticamente, y errores descritos junto al campo y asociados programáticamente.
8. Revisa cambios dinámicos: el recorrido seleccionado debe ser perceptible; los campos que ya no aplican no deben seguir en el orden de tabulación ni exponerse como controles activos. Mantén una ubicación de foco predecible y anuncia errores, cambios importantes y resultado de validación mediante un mecanismo accesible, por ejemplo una región de estado apropiada.
9. Comprueba uso con teclado y, cuando estén disponibles, lector de pantalla y herramientas automáticas. Las comprobaciones automáticas complementan, pero no sustituyen, la revisión manual. No afirmes conformidad basándote únicamente en un escáner.
10. Registra cada hallazgo con página/estado, criterio afectado, evidencia, impacto y corrección sugerida. Separa defectos confirmados de decisiones pendientes.

## Criterios para formularios dinámicos

- Los errores se expresan con texto claro, identifican el campo y explican cómo corregirlo; no dependen solo de color o iconos.
- El estado inválido y la relación entre control y mensaje están disponibles para tecnologías de asistencia.
- El resumen o anuncio de errores no desplaza el foco de forma inesperada. Si se mueve el foco, el destino es lógico y anunciado.
- Al alternar los recorridos Comercial y Empleo, los nombres, etiquetas, ayudas, obligatoriedad y orden de tabulación corresponden al recorrido visible.
- Los cambios de recorrido y el mensaje de éxito local se perciben sin exigir que el usuario descubra visualmente una actualización silenciosa.
- El resultado de éxito describe solo el comportamiento implementado. No debe afirmar que los datos se enviaron o recibieron si la validación es local.

## Resultado esperado

Entrega una lista priorizada de hallazgos y verificaciones con evidencia concreta. Indica qué páginas y recorridos se probaron, métodos usados, criterios que no pudieron verificarse y decisiones pendientes. No marques un criterio como aprobado si no se comprobó.
