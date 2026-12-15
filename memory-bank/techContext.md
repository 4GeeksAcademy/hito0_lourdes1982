# Contexto técnico

Este documento registra el estado técnico comprobable del repositorio. La presencia de una recomendación en la plantilla no significa que se haya aprobado como decisión de arquitectura.

## Hechos confirmados en el repositorio

- El repositorio es una plantilla de monorepo para el proyecto transversal de AI Engineering. Su README asigna responsabilidades a `uis/`, `services/`, `data/`, `agents/`, `skills/`, `mcps/`, `workflows/`, `packages/`, `shared/`, `docs/`, `infra/`, `scripts/` e `internal/`.
- `.devcontainer/devcontainer.json` configura una imagen base Ubuntu 24.04, Python 3.12, Node.js 22, Docker, GitHub CLI y SSH. Configura puertos reenviados 3000, 8000 y 5678.
- En `uis/` existen dos aplicaciones: `website/`, el sitio público estático, y `talent-pipeline-tracker/`, una aplicación Next.js con App Router para el ejercicio de gestión de candidaturas de People & Talent.
- `uis/talent-pipeline-tracker/package.json` declara Next.js `16.5.1`, React y React DOM `19.3.1`, TypeScript `^5` y Tailwind CSS `4.3.3`. Sus scripts son `dev`, `build`, `start` y `lint`. Son las versiones y comandos declarados por la aplicación; no se registra aquí una versión exacta resuelta de TypeScript.
- La aplicación Talent Pipeline Tracker aún contiene el starter de Next.js en `app/page.tsx`; sus funcionalidades de gestión de candidaturas están especificadas, pero no implementadas.
- La documentación de la aplicación y `BRIEFING-people&talent.es.md` establecen que el frontend consume la API mock externa de la academia en `https://playground.4geeks.com/tracker/api/v1`. La documentación oficial de esa API es la fuente de verdad para sus esquemas y campos. La API no forma parte del código de este repositorio.
- No se encontró una implementación de la API central de Brasaland en la estructura actual del repositorio. Esto es independiente de la API mock externa académica usada por Talent Pipeline Tracker.
- Existe `packages/shared/package.json` para `@repo/shared-types`, como paquete privado de tipos compartidos. Tiene versión `0.0.1` y no define scripts.
- `packages/shared/types/index.ts` contiene tipos genéricos de ejemplo (`Id` y `BaseEntity`), no un modelo de dominio completo.
- `packages/brasaland-utils` contiene modelos y utilidades TypeScript para menú, ventas, locaciones, desperdicio y métricas operativas. No contiene modelos de candidaturas ni de People & Talent.
- Los README raíz describen el estado actual y la relación de las fuentes corporativas, briefs de hitos, propuestas personales y documentación de aplicaciones. No hay `package.json` raíz ni runner de workspace configurado en la raíz.

## Convenciones de la plantilla

- El README raíz asigna las interfaces de usuario a `uis/`, los backends y workers a `services/`, los datos a `data/`, el código reutilizable a `packages/` y los recursos compartidos no empaquetados a `shared/`.
- La guía de `uis/` cataloga `website/` y `talent-pipeline-tracker/`. La referencia anterior a `backoffice` es un ejemplo general de la plantilla, no una aplicación existente ni una decisión de trasladar el tracker.
- Antes de crear o modificar código de producto, se debe comprobar el árbol y los recursos existentes y consultar el README raíz y el README de la ruta candidata. Si existe una guía local, se sigue esa guía.
- No se debe crear un segundo árbol de frontend, backend o API en una ubicación alternativa a la estructura de la plantilla.
- Si no está clara la ubicación de un componente o servicio, la propuesta debe justificarse y consultarse antes de implementarla.
- Para Talent Pipeline Tracker, el briefing funcional requiere Next.js con App Router, React, TypeScript y hooks de React, sin librerías externas de estado; exige llamadas asíncronas con `async`/`await`, estados de carga, éxito y error, y que las escrituras actualicen la interfaz sin recarga completa. Estos son requisitos específicos de este ejercicio, no una decisión global para todas las aplicaciones del monorepo.
- La API académica documentada en el briefing es la fuente de verdad del contrato para el tracker. Los nombres, tipos y esquemas deben obtenerse de su documentación; no se deben inferir ni adaptar.

## Recomendaciones de la plantilla, no decisiones aprobadas

- El README recomienda comenzar con una API FastAPI centralizada y evitar microservicios prematuros. No se encontró una decisión aprobada ni una API implementada en este repositorio.
- Las rutas de ejemplo, tecnologías sugeridas y responsabilidades descritas en los README orientan la organización; no confirman por sí solas la selección de un framework, servicio o arquitectura concreta.

## Decisiones técnicas pendientes

- Frameworks y tecnologías para futuras aplicaciones distintas de Talent Pipeline Tracker, cuyo stack está declarado en su manifest y acotado por su briefing.
- Arquitectura de la API central de Brasaland, persistencia, autenticación, despliegue y observabilidad. Para el tracker, el contrato de la API mock académica externa es la referencia oficial; los detalles del esquema deben consultarse allí y no reproducirse mediante supuestos.
- Fuentes de datos, integraciones con los sistemas de punto de venta y mecanismos de ingesta.
- Dependencias de ejecución, gestor de paquetes y configuración de workspace para las aplicaciones futuras; actualmente no existe un runner de workspace en la raíz.
- Diseño técnico, permisos y flujo de aprobación del agente propuesto para compras.

## Referencias

- [README del monorepo](../README.md)
- [README del monorepo en español](../README.es.md)
- [Guía de interfaces](../uis/README.md)
- [Guía de interfaces en español](../uis/README.es.md)
- [README de Talent Pipeline Tracker](../uis/talent-pipeline-tracker/README.md)
- [Briefing funcional de People & Talent](../BRIEFING-people&talent.es.md)
- [Guía de servicios](../services/README.md)
- [Datos fuente](../data/raw/README.md)
- [Pipelines de datos](../data/pipelines/README.md)
- [Datos procesados](../data/process/README.md)
- [Evaluación de datos](../data/eval/README.md)
- [Configuración del devcontainer](../.devcontainer/devcontainer.json)
- [Paquete de tipos compartidos](../packages/shared/package.json)
- [Tipos actuales](../packages/shared/types/index.ts)
- [README de brasaland-utils](../packages/brasaland-utils/README.md)
- [Project brief](./projectbrief.md)
