# Carpeta `uis`

Esta carpeta contiene las aplicaciones de Brasaland con interfaz de usuario. Cada aplicación tiene su propio alcance y README; este documento sirve como catálogo y guía común de ubicación.

## Aplicaciones

- [`website/`](./website/): sitio web público estático de Brasaland. Su [README](./website/README.md) describe páginas, comportamiento, validación e instrucciones para ejecutarlo localmente.
- [`talent-pipeline-tracker/`](./talent-pipeline-tracker/): aplicación Next.js con App Router existente para el ejercicio de gestión de candidaturas de People & Talent. Consulta su [README](./talent-pipeline-tracker/README.md) y el [briefing funcional](../BRIEFING-people%26talent.es.md).

## Ubicación

Las interfaces se ubican en `uis/` y se organizan por ámbito de aplicación. La ubicación `backoffice` mencionada en guías antiguas de la plantilla es un ejemplo general; no es una aplicación existente ni un requisito para crear otra. Talent Pipeline Tracker continúa en su directorio actual; no se debe duplicar su configuración en otro frontend.

Cada README de aplicación debe identificar su finalidad, tecnología, comandos, dependencias de API o datos y enlaces a los requisitos de referencia. El [README raíz](../README.es.md) indexa la estructura general y las relaciones entre documentos.

> _English version: [README.md](./README.md)._
