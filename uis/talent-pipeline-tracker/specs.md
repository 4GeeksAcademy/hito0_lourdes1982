# Talent Pipeline Tracker: especificación funcional y técnica

## Propósito y fuentes

Esta especificación define el comportamiento esperado y los límites técnicos de la aplicación interna de People & Talent de Brasaland Digital para gestionar candidaturas al puesto de **Asistente de Dirección**, en la sede corporativa de Medellín.

- [Briefing de People & Talent](../../BRIEFING-people%26talent.es.md): fuente del encargo, requisitos funcionales originales, estados, etapas y etiquetas de interfaz.
- [Contexto corporativo de Brasaland](../../CONTEXT.es.md): fuente de identidad, departamentos y responsabilidades. Ashley Turner impulsa la necesidad desde People & Culture; Nicolás Park es el CTO. Esta herramienta no altera la organización ni las responsabilidades corporativas.
- [Documentación oficial de la API académica](https://playground.4geeks.com/tracker/api/v1/docs): única fuente de verdad para campos, tipos, esquemas, parámetros y semántica de la API.

El briefing define **qué necesita el equipo**. Esta especificación organiza esos requisitos y concreta criterios verificables y límites técnicos para esta aplicación. No sustituye las fuentes anteriores ni duplica los esquemas de la API.

## Alcance y estado

El producto es un frontend Next.js dentro de la aplicación existente `uis/talent-pipeline-tracker`. Consume la API mock académica centralizada; no incluye la creación de un backend propio ni cambios al contrato de la academia.

La aplicación existente es un starter de Next.js. Las funcionalidades descritas aquí son requisitos pendientes de implementación, no capacidades que ya se encuentren disponibles.

## Contrato de API

- URL base: `https://playground.4geeks.com/tracker/api/v1`
- Documentación contractual: [API Tracker](https://playground.4geeks.com/tracker/api/v1/docs)
- Operaciones del ejercicio:
  - `GET /records`: consultar candidaturas.
  - `GET /records/:id`: consultar una candidatura.
  - `POST /records`: registrar una candidatura.
  - `PUT /records/:id` y `PATCH /records/:id`: actualizar una candidatura conforme a la semántica definida por la API.
  - `GET /records/:id/notes`: consultar sus notas.
  - `POST /records/:id/notes`: añadir una nota.
  - `DELETE /records/{id}/notes/{note_id}`: eliminar una nota de acuerdo con el mecanismo definido por la API.

Los nombres y tipos de campos, campos obligatorios, cuerpos de solicitud y respuesta, parámetros, identificadores de notas y códigos/formatos de error se deben obtener de la documentación oficial. Esta especificación no los inventa ni los redefine. No se debe suponer que la API acepta parámetros de búsqueda o filtros no documentados.

## Requisitos funcionales

### Navegación y vistas

La navegación se implementará con Next.js App Router. Las rutas siguientes son rutas de interfaz de esta aplicación; no cambian las rutas del backend:

| Ruta de interfaz        | Vista y comportamiento                                       |
| ----------------------- | ------------------------------------------------------------ |
| `/`                     | Listado de candidaturas, búsqueda y filtros.                 |
| `/candidates/[id]`      | Detalle de una candidatura, cambios de estado/etapa y notas. |
| `/candidates/new`       | Formulario para registrar una candidatura.                   |
| `/candidates/[id]/edit` | Formulario para editar una candidatura existente.            |

La navegación entre el listado, detalle, alta y edición no debe requerir una recarga completa de la página.

### Listado, búsqueda y filtros

- Consultar el conjunto de candidaturas disponible mediante el contrato documentado de `GET /records`.
- Mostrar para cada candidatura el nombre completo, el puesto, el estado y la etapa. Los datos se obtienen de las estructuras definidas por la API; no se presuponen nombres de campos.
- Las query keys de la URL son estado exclusivo de la interfaz: `q` contiene el texto de búsqueda por nombre o email, `status` el filtro de estado y `stage` el filtro de etapa.
- Buscar por nombre o email sin recargar la página y mantener la búsqueda en los parámetros de la URL.
- Filtrar por estado y etapa mediante parámetros de búsqueda de la URL y `useSearchParams`.
- Usar `useSearchParams` para leer la búsqueda y los filtros desde la URL. Al abrir una URL que los contiene, la vista debe reflejarlos y mostrar los resultados correspondientes. Cambiar los controles de búsqueda o filtro debe mantener la URL sincronizada sin una navegación de página completa.
- Estas query keys no definen ni amplían el contrato del backend. La interfaz no debe reenviarlas directamente: cualquier traducción a parámetros backend corresponde al adaptador y debe basarse en el contrato de ese backend. El OpenAPI académico disponible documenta `status`, `stage`, `search`, `page` y `limit` para `GET /records`, pero esos nombres no establecen el contrato de un backend propio futuro ni hacen que `q` se envíe automáticamente como `search`.
- Cuando el contrato backend aplicable no documente búsqueda o filtros, estos se aplican al conjunto obtenido según ese contrato.
- El listado no muestra notas internas.

### Detalle y gestión de candidaturas

- Abrir una candidatura desde el listado y cargar el detalle con `GET /records/:id`.
- Mostrar nombre, email, teléfono, puesto, perfil de LinkedIn, enlace al CV, años de experiencia, estado, etapa y fecha de aplicación. Estos son datos visibles; sus nombres y tipos en la API se obtienen exclusivamente de la documentación oficial.
- Permitir actualizar el estado y la etapa desde el detalle mediante `PATCH /records/:id`, con el cuerpo definido por el contrato oficial.
- Permitir pasar a edición y guardar cambios mediante `PUT /records/:id`, con el formato definido por la API.
- Tras una escritura satisfactoria, reflejar los datos actualizados en la interfaz sin recarga completa.

### Notas internas

- Las notas se consultan y gestionan desde el detalle de la candidatura mediante las operaciones documentadas de notas.
- Permitir consultar, añadir y eliminar notas.
- Las notas solo se presentan en el detalle; nunca en el listado.
- El formato de la nota y cómo se identifica para eliminarla se rigen por la documentación de la API, no por una estructura inferida en este documento.

### Alta y validación

- El formulario de alta envía a `POST /records` todos los campos obligatorios definidos en la documentación oficial.
- El formulario de edición presenta los datos de la candidatura y envía los cambios mediante la operación y el esquema oficiales.
- Validar los campos requeridos y restricciones conforme al contrato documentado. No añadir campos, obligatoriedades ni reglas de dominio no definidas por el briefing o la API.
- Mostrar errores de validación y errores devueltos por la API de forma comprensible, sin inventar el formato de respuesta de error.
- Ofrecer feedback de envío pendiente, éxito y error. No limpiar ni dar por guardados los datos antes de confirmar una respuesta satisfactoria.

## Reglas de presentación

Los valores internos de estado y etapa se traducen a estas etiquetas visibles. Los valores crudos de la API no deben mostrarse como texto de interfaz.

| Campo  | Valor de API          | Etiqueta visible      |
| ------ | --------------------- | --------------------- |
| Estado | `received`            | Recibida              |
| Estado | `in_progress`         | En proceso            |
| Estado | `selected`            | Seleccionada          |
| Estado | `discarded`           | Descartada            |
| Etapa  | `pending`             | Pendiente de revisión |
| Etapa  | `review`              | En revisión           |
| Etapa  | `personal_interview`  | Entrevista personal   |
| Etapa  | `technical_interview` | Entrevista técnica    |
| Etapa  | `offer_presented`     | Oferta presentada     |

La capa de presentación debe usar las etiquetas para controles, tablas, detalle, mensajes y feedback. La traducción no modifica los valores enviados o recibidos por la API.

## Requisitos técnicos

- Tecnologías de aplicación: Next.js con App Router, React y TypeScript.
- Estado de interacción gestionado con hooks de React. No usar Redux, Zustand, Jotai ni otra librería externa de gestión de estado.
- Todas las llamadas a la API se implementan de forma asíncrona con `async`/`await`.
- Tipar en TypeScript las estructuras de solicitud y respuesta según el contrato académico. No inventar campos ni usar un tipo de presentación como sustituto del tipo de API.
- Cada operación de lectura contempla estados de carga, éxito y error.
- Cada escritura contempla estado pendiente, resultado satisfactorio y error, y sincroniza la interfaz tras el éxito sin recarga completa.
- La búsqueda y los filtros no deben causar una recarga completa del documento.
- No introducir dependencias externas de gestión de estado ni crear una API/backend alternativo.

## Organización del código

Mantener la aplicación dentro de `uis/talent-pipeline-tracker`; no crear una segunda aplicación ni duplicar configuración. Organizar responsabilidades dentro de la estructura existente según necesidad:

```text
uis/talent-pipeline-tracker/
  app/
    page.tsx                         # listado, filtros y búsqueda
    candidates/
      new/page.tsx                   # alta
      [id]/page.tsx                  # detalle y notas
      [id]/edit/page.tsx             # edición
  components/                        # elementos de interfaz reutilizables
  hooks/                             # estado y comportamiento cliente reutilizable, cuando proceda
  services/                          # llamadas HTTP y manejo del contrato API
  types/                             # tipos API y tipos de vista, derivados del contrato
  utils/                             # traducción estado/etapa y funciones puras de presentación
```

Esta organización describe responsabilidades y no obliga a crear archivos vacíos ni abstracciones sin uso. Los componentes presentan la interfaz; los hooks coordinan interacción cliente cuando sea necesario; los servicios encapsulan las llamadas asíncronas; los tipos reflejan los esquemas oficiales; las utilidades contienen transformaciones puras como las etiquetas visibles.

## Criterios de aceptación verificables

| ID    | Requisito                       | Criterio verificable                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | Navegación App Router           | Desde `/` se puede abrir el detalle de una candidatura, iniciar un alta y abrir la edición desde un detalle, usando las rutas de interfaz especificadas y sin recarga completa.                                                                                                                                                                                                                                                           |
| AC-02 | Listado                         | La vista `/` presenta las candidaturas disponibles y muestra nombre completo, puesto, estado y etapa de cada una.                                                                                                                                                                                                                                                                                                                         |
| AC-03 | Búsqueda                        | Una búsqueda por nombre o email actualiza los resultados sin recarga completa; vaciar la búsqueda restaura los resultados correspondientes a los filtros activos.                                                                                                                                                                                                                                                                         |
| AC-04 | Filtros en URL                  | Estado y etapa se pueden filtrar; la URL refleja los filtros, `useSearchParams` los lee y abrir una URL filtrada restaura controles y resultados.                                                                                                                                                                                                                                                                                         |
| AC-05 | Etiquetas                       | La UI presenta `received` como «Recibida», `in_progress` como «En proceso», `selected` como «Seleccionada» y `discarded` como «Descartada»; presenta `pending` como «Pendiente de revisión», `review` como «En revisión», `personal_interview` como «Entrevista personal», `technical_interview` como «Entrevista técnica» y `offer_presented` como «Oferta presentada». Nunca muestra los valores internos como texto de estado o etapa. |
| AC-06 | Detalle                         | Abrir una candidatura consulta `GET /records/:id` y muestra nombre, email, teléfono, puesto, perfil de LinkedIn, enlace al CV, años de experiencia, estado, etapa y fecha de aplicación, usando los nombres/tipos oficiales de la API y las etiquetas legibles para estado y etapa.                                                                                                                                                       |
| AC-07 | Actualización de estado/etapa   | Desde el detalle se puede guardar un cambio de estado y/o etapa mediante `PATCH /records/:id`; tras el éxito, el resultado se refleja sin recargar la página.                                                                                                                                                                                                                                                                             |
| AC-08 | Consulta de notas               | El detalle consulta las notas mediante `GET /records/:id/notes`; ningún texto de nota aparece en el listado.                                                                                                                                                                                                                                                                                                                              |
| AC-09 | Alta y eliminación de notas     | Desde el detalle se puede crear y eliminar una nota usando los formatos e identificadores definidos por la API; el resultado actualizado aparece sin recarga completa.                                                                                                                                                                                                                                                                    |
| AC-10 | Alta de candidatura             | `/candidates/new` valida y envía todos los campos obligatorios definidos por la API mediante `POST /records`; no agrega campos supuestos.                                                                                                                                                                                                                                                                                                 |
| AC-11 | Edición de candidatura          | `/candidates/[id]/edit` carga y permite guardar la edición mediante `PUT /records/:id`, respetando el cuerpo definido por el contrato oficial; los cambios se muestran sin recarga completa.                                                                                                                                                                                                                                              |
| AC-12 | Validación y feedback           | Alta y edición informan de validación, envío pendiente, éxito y error; los errores del backend se presentan sin depender de un formato no documentado.                                                                                                                                                                                                                                                                                    |
| AC-13 | Estados de lectura              | Listado, detalle y notas muestran estados distinguibles de carga, éxito y error. Un resultado exitoso sin elementos se representa sin tratarlo como fallo.                                                                                                                                                                                                                                                                                |
| AC-14 | Operaciones asíncronas          | Las llamadas de lectura y escritura a la API usan `async`/`await`; los errores no quedan como rechazos sin gestionar.                                                                                                                                                                                                                                                                                                                     |
| AC-15 | Sin recarga completa            | Buscar, filtrar, cambiar datos y gestionar notas actualiza la vista mediante navegación/estado de cliente, sin recargar completamente el documento.                                                                                                                                                                                                                                                                                       |
| AC-16 | Tipado                          | Los tipos TypeScript de solicitudes y respuestas corresponden a los esquemas de la documentación oficial, sin propiedades inventadas.                                                                                                                                                                                                                                                                                                     |
| AC-17 | Restricción de estado           | La aplicación usa hooks de React para el estado y no depende de Redux, Zustand, Jotai ni otra librería externa de estado.                                                                                                                                                                                                                                                                                                                 |
| AC-18 | Separación de responsabilidades | La implementación mantiene rutas, componentes, hooks cuando proceda, servicios, tipos y utilidades en responsabilidades diferenciadas dentro de esta aplicación.                                                                                                                                                                                                                                                                          |
| AC-19 | Contrato y alcance              | La aplicación consume la URL base y endpoints académicos especificados; no añade un backend propio ni modifica o renombra el contrato.                                                                                                                                                                                                                                                                                                    |

## AC-20: Búsqueda en URL

**Requisito obligatorio solicitado para este ejercicio:** la búsqueda por nombre o email se representa mediante query parameters y se lee con `useSearchParams`; abrir una URL con una búsqueda debe restaurar el término y los resultados correspondientes, sin recarga completa.

**Mejoras adicionales no obligatorias:** decidir que cada pulsación de búsqueda cree una entrada independiente en el historial del navegador o aplicar debounce son decisiones de interacción opcionales. No son criterios de aceptación mientras no se soliciten expresamente.

## Detalles que deben resolverse consultando el contrato

Esta especificación no reproduce los esquemas de API. Antes de implementar formularios, tipos o borrado de notas, consultar en la documentación oficial los campos y sus tipos, obligatoriedad, cuerpos y respuestas, parámetros admitidos, códigos de estado, formato de errores, paginación si existe y mecanismo para identificar notas. La falta de esos detalles en este archivo no autoriza a inferirlos.
