# BRIEFING — Brasaland · Hito 3: Talent Pipeline Tracker

> **Ruta en el repositorio:** `03-talent-pipeline-tracker/brasaland-BRIEFING.md`

---

## Tu empresa

Eres parte del equipo **Brasaland Digital**, la unidad tecnológica interna de Brasaland, una cadena de restaurantes de parrilla con 14 locales en Colombia y Florida. Tu trabajo es construir las herramientas que los equipos operativos usarán en el día a día.

---

## El encargo

Ashley Turner, People Manager, ha enviado el siguiente correo con copia a Nicolás Park, CTO:

> **Para:** Nicolás Park (CTO)
> **CC:** Equipo Brasaland Digital
> **Asunto:** URGENTE — Necesitamos la herramienta de selección esta semana
>
> Nicolás,
>
> Te escribo porque ya no podemos seguir gestionando el proceso de selección del **Asistente de Dirección** en una hoja de Google Sheets. Llevamos más de cien candidaturas y tres personas editando el mismo archivo a la vez. Esta mañana hemos perdido los datos de dos candidatos por un error al guardar.
>
> Entiendo que el backend ya está listo. Necesito que alguien del equipo monte el frontend esta semana, no puede esperar más.
>
> Lo que necesito que haga la herramienta:
>
> - Ver todas las candidaturas de un vistazo: nombre, puesto, estado y etapa.
> - Filtrar por estado y etapa, y buscar por nombre o email sin recargar la página.
> - Entrar al detalle de cada candidato y poder cambiarle el estado o la etapa desde ahí.
> - Apuntar notas internas después de cada llamada o entrevista, y borrarlas si ya no sirven.
> - Registrar candidatos que llegan por otras vías y corregir datos cuando vienen mal.
>
> Gracias por escalarlo.
>
> Ashley

---

## Contexto del proceso de selección

| Campo          | Valor                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------- |
| Puesto         | Asistente de Dirección                                                                          |
| Empresa        | Brasaland                                                                                       |
| Ubicación      | Sede corporativa, Medellín                                                                      |
| Perfil buscado | Experiencia en asistencia ejecutiva, manejo de agenda y viajes corporativos, inglés profesional |

---

## API y datos

La API mock está desplegada de forma centralizada y es compartida por todos los contextos del curso. Los campos, valores y estructura son los definidos en la especificación técnica del backend. No es necesario adaptarlos.

- **URL base:** `https://playground.4geeks.com/tracker/api/v1`
- **Documentación oficial del contrato:** [API de Tracker](https://playground.4geeks.com/tracker/api/v1/docs)
- **Fuente de verdad:** la especificación de la academia define los nombres de campos, tipos, valores y esquemas de entrada y salida. No inventes campos, no cambies nombres y no sustituyas el contrato.
- El backend propio no forma parte de este alcance: el frontend consume la API mock académica existente.

Endpoints disponibles para el ejercicio:

- `GET /records`
- `GET /records/:id`
- `POST /records`
- `PUT /records/:id`
- `PATCH /records/:id`
- `GET /records/:id/notes`
- `POST /records/:id/notes`
- `DELETE /records/{id}/notes/{note_id}`

### Valores de `status`

| Valor API     | Etiqueta en la UI |
| ------------- | ----------------- |
| `received`    | Recibida          |
| `in_progress` | En proceso        |
| `selected`    | Seleccionada      |
| `discarded`   | Descartada        |

### Valores de `stage`

| Valor API             | Etiqueta en la UI     |
| --------------------- | --------------------- |
| `pending`             | Pendiente de revisión |
| `review`              | En revisión           |
| `personal_interview`  | Entrevista personal   |
| `technical_interview` | Entrevista técnica    |
| `offer_presented`     | Oferta presentada     |

> Los valores crudos de la API (`in_progress`, `personal_interview`, etc.) no deben aparecer nunca en la interfaz. Usa siempre las etiquetas de esta tabla.

---

## Requisitos funcionales

1. Consultar el listado de candidaturas y mostrar nombre completo, puesto, estado y etapa.
2. Buscar candidaturas por nombre o email sin recargar la página.
3. Filtrar por estado y etapa mediante query parameters de la URL y `useSearchParams`.
4. Acceder a cada candidatura mediante una ruta de detalle de Next.js App Router y consultar todos los datos del candidato definidos por la API.
5. Desde el detalle, actualizar estado y etapa.
6. Consultar las notas internas del candidato, añadir notas y eliminar notas existentes.
7. Registrar nuevas candidaturas y editar las existentes.
8. Validar los formularios y mostrar los errores de validación de forma comprensible.

## Requisitos técnicos y de interacción

- Usar Next.js con App Router, React, TypeScript y hooks de React para el estado de interfaz.
- No añadir Redux, Zustand, Jotai ni otra librería externa de gestión de estado.
- Tipar en TypeScript los datos de API de acuerdo con los esquemas oficiales; no crear tipos basados en campos supuestos.
- Realizar todas las llamadas API de forma asíncrona con `async`/`await`.
- Cada operación de lectura debe contemplar estados de carga, éxito y error.
- Las operaciones de escritura deben reflejarse en la interfaz sin recargar completamente la página.
- Los filtros deben conservar su estado en query parameters, usando `useSearchParams` para leerlos en la interfaz.

## Criterios de aceptación

- El listado permite consultar candidaturas, buscar por nombre/email y filtrar por estado/etapa sin recarga completa.
- El detalle permite consultar los datos del candidato, cambiar estado y etapa, y consultar, crear y eliminar notas.
- Se pueden registrar y editar candidaturas con validación y feedback de carga, éxito o error.
- Los cambios de escritura se reflejan en la interfaz sin una recarga completa de página.
- Los estados y etapas siempre muestran las etiquetas legibles de este briefing; nunca se presentan los valores internos de API.
- Las notas internas aparecen únicamente dentro del detalle del candidato, no en el listado.
- El formulario de registro contiene todos los campos obligatorios definidos en la documentación oficial de la API.
- Los modelos de TypeScript respetan los esquemas oficiales de la API.

---

_Documento interno — 4Geeks Academy · AI Engineering Track_
_Contexto de uso exclusivo en la generación de proyectos del programa_
