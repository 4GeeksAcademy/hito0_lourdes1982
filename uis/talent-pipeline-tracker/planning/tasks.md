# Talent Pipeline Tracker: seguimiento de tareas

Todas las tareas inician pendientes. Para cada una se llevan tres estados separados: implementación, verificación y aprobación de la usuaria. No marcar aprobación ni cerrar tareas sin confirmación expresa. Conservar IDs e historial; no eliminar ni renumerar tareas aprobadas sin justificación y aprobación.

## Fase A: Seguimiento y decisiones

### TASK-01 — Crear el registro y sincronizar índices

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Crear este registro con TASK-01..TASK-19 y enlazar los documentos de planificación.
- **Archivos existentes:** `uis/talent-pipeline-tracker/README.md`, `README.md`, `README.es.md`; consultar `uis/README.md` y `uis/README.es.md` (ya enlazan el README de la app).
- **Archivo nuevo:** `uis/talent-pipeline-tracker/planning/tasks.md`.
- **Dependencias:** aprobación del plan.
- **AC:** trazabilidad de AC-01..AC-20; sin AC funcional directo.
- **Verificación:** IDs únicos/correlativos, enlaces válidos, casillas independientes y pendientes.
- **Bloqueos:** ninguno tras aprobación. No limpiar boilerplate repetido del README.

### TASK-02 — Verificar el contrato oficial OpenAPI

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Inspeccionar el contrato académico para cada operación antes de escribir tipos o servicios.
- **Archivos a consultar:** `specs.md`, `BRIEFING-people&talent.es.md`, `uis/talent-pipeline-tracker/AGENTS.md` y `https://playground.4geeks.com/tracker/api/v1/docs`.
- **Archivos modificados por autorización expresa:** `BRIEFING-people&talent.es.md`, `uis/talent-pipeline-tracker/specs.md` y `uis/talent-pipeline-tracker/README.md`; solo se corrigió la ruta de eliminación de nota, sin alterar otros requisitos.
- **Dependencias:** TASK-01. Independiente de TASK-03 y TASK-04.
- **AC:** prerrequisito de AC-02, AC-06..AC-14, AC-16 y AC-19; no los cierra por sí sola.
- **Verificación:** Confirmar campos/nombres/tipos/requeridos, GET listado y detalle, parámetros/paginación, cuerpos y semántica POST/PUT/PATCH, schemas de notas y mecanismo DELETE, respuestas, errores y códigos. Registrar en este documento cualquier detalle no verificable y detener solo las tareas que dependan de él.
- **Bloqueos:** No asumir que falta información en la API ni poner en duda su validez. Escalar los detalles contractuales realmente no verificables.
- **Resultados verificados en OpenAPI:** `GET /records` documenta los query params `status`, `stage`, `search`, `page` y `limit`. `POST /records` usa `RecordCreate`; `PUT /records/{id}` también usa `RecordCreate`; `PATCH /records/{id}` usa `RecordPatch`; `RecordOut` declara los campos del registro. `RecordCreate` requiere `full_name`, `email`, `phone`, `position` y `experience_years`; `linkedin_url` y `cv_url` son anulables. `NoteCreate` requiere `content` no vacío. OpenAPI también expone `DELETE /records/{id}`, que no se incorpora al producto porque no forma parte del alcance funcional aprobado.
- **Schemas ausentes:** OpenAPI deja sin schema de respuesta `GET /records`, `GET /records/{id}`, `GET /records/{id}/notes` y la respuesta de `POST /records/{id}/notes`. No inferir el envelope del listado, el objeto de detalle o el schema de nota a partir de `RecordOut` ni de una respuesta de ejemplo.
- **Fuentes alternativas:** La vista oficial ReDoc referencia el mismo `openapi.json`; la búsqueda local no encontró otra definición contractual. La búsqueda en repositorios públicos de 4Geeks encontró implementaciones/materiales de estudiantes, que no son fuente contractual oficial y no se utilizaron para inferir schemas.
- **Bloqueos:** La discrepancia de ruta queda resuelta mediante la actualización autorizada anterior. No asumir schemas de respuesta ausentes ni poner en duda la API: bloquear únicamente el consumo/mapeo de esas respuestas hasta que exista aclaración contractual oficial.

### TASK-03 — Resolver y documentar parámetros de URL

- [x] Implementación
- [x] Verificación
- [x] Aprobación de la usuaria
- **Objetivo:** Acordar nombres de query keys para búsqueda/filtros y documentar su sincronización con `useSearchParams`.
- **Archivos a consultar:** `specs.md`, briefing y guía local pertinente de Next.js. Registrar la decisión aprobada en este documento sin cambiar fuentes de requisitos.
- **Archivos nuevos:** ninguno.
- **Decisión aprobada:** `q` representa la búsqueda por nombre/email; `status` y `stage` representan filtros de interfaz. Son query keys de URL, no parámetros backend. La interfaz no pasa estas keys directamente al backend; el mapeo corresponde al adaptador según el contrato aplicable. El contrato académico actual documenta `status`, `stage`, `search`, `page` y `limit` para `GET /records`; no se infiere que ese sea el contrato del backend propio futuro.
- **Dependencias:** TASK-01. Independiente de TASK-02 y TASK-04; TASK-12 depende de esta decisión para implementar la sincronización de URL.
- **AC:** prepara AC-03, AC-04, AC-15 y AC-20.
- **Verificación:** Claves y separación UI/backend documentadas en `specs.md` y este registro; el comportamiento de sincronización de URL y `useSearchParams` se verificará en TASK-12. Envío al backend se rige por su contrato, no por coincidencia de nombres. Historial por pulsación y debounce siguen opcionales.
- **Estado:** Decisión aprobada y registrada; implementación de búsqueda/filtros pendiente en TASK-12.

### TASK-04 — Acordar estrategia segura de pruebas de escritura

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Verificar operaciones de escritura desde la interfaz sin mutar la API académica compartida.
- **Archivos nuevos/modificados:** `services/api-mock.ts`, `services/api-client.ts`, este registro, `planning/plan.md` y `README.md`.
- **Dependencias:** TASK-01. La estrategia de mocks no requiere contrato de respuestas no documentadas; las operaciones simuladas siguen las rutas y request schemas confirmados en TASK-02.
- **AC:** prerrequisito de verificación de escritura en AC-07, AC-09, AC-10 y AC-11; no bloquea la implementación ni tareas no relacionadas.
- **Decisión:** En desarrollo, `NEXT_PUBLIC_API_URL=mock://tracker` enruta `apiRequest` a un adaptador en memoria; no llama a `fetch` ni a la API compartida. La UI existente permite probar `POST /records`; los servicios de `PUT /records/{id}`, `PATCH /records/{id}`, `POST /records/{id}/notes` y `DELETE /records/{id}/notes/{note_id}` quedan cubiertos por el mismo adaptador para cuando existan sus vistas, sin implementar esas vistas en TASK-04.
- **Limitaciones aceptadas:** El estado de candidaturas simulado vive solo en memoria mientras vive el módulo; al reinicializarlo, se vuelve a sembrar desde el fixture. POST/DELETE de notas no almacenan ni eliminan notas y no cambian `notes_count`. PUT/PATCH no actualizan `updated_at`. El adaptador no implementa GET ni declara contratos de respuesta GET. Su finalidad se limita a simular las cinco operaciones de escritura para probarlas sin contactar con la API real.
- **Contrato de la simulación:** El fixture JSON contiene objetos `RecordOut` y se usa como semilla/respuesta; nunca se envía como payload `RecordCreate`. POST/PUT validan `RecordCreate`; PATCH valida `RecordPatch`; POST de nota valida `NoteCreate`. Las candidaturas de escritura responden con `RecordOut`, según los schemas de escritura documentados. POST de nota devuelve respuesta vacía no interpretada porque OpenAPI no documenta su schema; DELETE de nota devuelve `204`, según OpenAPI. Para campos nulos de `RecordPatch`, el mock conserva el valor previo para poder responder con `RecordOut`; es una limitación de la simulación, no semántica atribuida a la API. El mock registra método, ruta, content type, nombres de campos y status, sin valores enviados.
- **Comprobaciones realizadas:** Los servicios de escritura pasan por el adaptador en memoria para POST/PUT/PATCH de candidaturas y POST/DELETE de notas; método, ruta, content type, nombres de campos y respuestas comprobados. `fetch` se sustituyó por una función que falla y no fue invocada. `tsc --noEmit`, ESLint de los dos módulos y GET local de `/candidates/new` (HTTP 200) pasan.
- **Comprobación manual en navegador:** La usuaria informa que en Microsoft Edge, modo demo/mock, validó y envió el formulario de alta; el POST mock tuvo éxito. La edición se abrió con datos precargados, pero no se guardó. No se probaron PATCH ni CRUD de notas desde la UI. No se hicieron escrituras contra la API real.
- **Pendiente de verificación:** Completar las comprobaciones interactivas restantes del mock que correspondan al alcance de esta tarea y observar sus solicitudes/resultados. La casilla de verificación permanece sin marcar; esta prueba parcial no verifica toda la estrategia. No se ejecutaron escrituras reales ni se simuló `DELETE /records/{id}`, fuera del alcance funcional.
- **Estado:** Implementación del mock y documentación realizada; verificación parcial, tarea aún no verificada; aprobación pendiente.

## Fase B: Contrato y lógica compartida

### TASK-05 — Definir tipos TypeScript del contrato

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Modelar los schemas confirmados (`RecordCreate`, `RecordPatch`, `RecordOut`, `NoteCreate`) y separar API de tipos de vista solo si difieren; no asignar tipo inventado a las respuestas sin schema.
- **Archivos nuevos:** `types/api.ts`; `types/view.ts` solo si se justifica.
- **Dependencias:** TASK-02.
- **AC:** AC-16; base de AC-02, AC-06..AC-11 y AC-19.
- **Verificación:** `npx tsc --noEmit` desde la app y cotejo propiedad por propiedad con OpenAPI; no inferir campos.
- **Bloqueos:** Schemas o requeridos sin verificar.
- **Bloqueos:** La tipificación/mapeo de las respuestas de `GET /records`, `GET /records/{id}`, `GET /records/{id}/notes` y `POST /records/{id}/notes` requiere schema contractual. Los tipos de request y respuestas que sí tienen schema pueden avanzar.
- **Estado parcial:** Implementados y verificados los modelos con schema oficial en `types/api.ts`. La tipificación/mapeo de las respuestas de `GET /records`, `GET /records/{id}`, `GET /records/{id}/notes` y `POST /records/{id}/notes` sigue pendiente de schema contractual; los tipos confirmados no se extienden a esas respuestas.
- **Bloqueos:** La tipificación/mapeo de las cuatro respuestas anteriores requiere schema contractual. Los tipos de request y las respuestas que sí tienen schema pueden avanzar.

### TASK-06 — Configurar conexión a API y transporte

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Centralizar `fetch`, `async`/`await` y respuestas HTTP usando el valor existente de `NEXT_PUBLIC_API_URL` en `.env.local`.
- **Archivos existentes:** `.env.local` raíz (inspeccionar solo la asignación objetivo; no modificarla ni mostrar el valor), `.gitignore` raíz (vacío; añadir regla exacta `/.env.local`), `uis/talent-pipeline-tracker/.gitignore` (ya ignora `.env*` dentro de la app), guía instalada de Next.js en `uis/talent-pipeline-tracker/node_modules/next/dist/docs/`.
- **Archivo nuevo:** `services/api-client.ts`.
- **Dependencias:** TASK-01. No depende de TASK-02, TASK-03 ni TASK-04.
- **AC:** AC-14, AC-19 y soporte transversal para llamadas API.
- **Verificación:** Confirmar que `.env.local` queda ignorado/no rastreado y que la app recibe `NEXT_PUBLIC_API_URL` sin imprimir el valor; sin fallback hardcodeado, duplicación de la variable ni exposición de otras variables. Lint y tipos. Consultar las guías locales antes de programar.
- **Estado verificado:** `/.env.local` permanece ignorado por Git; `next.config.ts` usa `@next/env` ya instalado para cargar el archivo raíz sin copiarlo ni moverlo, y exige `NEXT_PUBLIC_API_URL` sin imprimir el valor. `services/api-client.ts` centraliza `fetch` y devuelve respuestas HTTP sin asumir schemas. TypeScript, ESLint y `next build` pasaron; `next dev` y `next start` respondieron HTTP 200. No se realizaron escrituras a la API.

### TASK-07 — Implementar servicios de candidaturas

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Encapsular GET listado/detalle, POST alta, PUT edición y PATCH estado/etapa con semántica y payload oficiales.
- **Archivo nuevo:** `services/records.ts`; usar tipos y transporte previos.
- **Dependencias:** TASK-02, TASK-05 y TASK-06. TASK-04 no bloquea implementación.
- **AC:** soporte de AC-02, AC-06, AC-07, AC-10, AC-11, AC-14 y AC-19.
- **Verificación:** Métodos y payloads cotejados con OpenAPI; implementar requests con schemas confirmados. Pruebas reales de escritura según TASK-04.
- **Bloqueos:** El consumo tipado de respuestas de `GET /records` y `GET /records/{id}` espera sus schemas; `POST /records`, `PUT /records/{id}` y `PATCH /records/{id}` tienen request/response schemas documentados y no quedan bloqueados por esa ausencia. Las escrituras reales siguen sujetas a TASK-04.
- **Estado verificado:** `services/records.ts` implementa GET listado/detalle sin mapear sus respuestas y POST/PUT/PATCH con payloads y respuestas `RecordOut` documentados. TypeScript y ESLint pasan. No se realizaron escrituras a la API.

### TASK-08 — Implementar servicios de notas

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Encapsular GET/POST/DELETE y mecanismo de identificación conforme al OpenAPI.
- **Archivo nuevo:** `services/notes.ts`.
- **Dependencias:** TASK-02 y TASK-06. TASK-04 no bloquea implementación.
- **AC:** AC-08, AC-09, AC-14 y AC-19.
- **Verificación:** GET/POST usan las rutas documentadas; `NoteCreate.content` es requerido y no vacío; DELETE usa `/{id}/notes/{note_id}` y responde 204. No tipar responses sin schema. Escrituras simuladas o autorizadas.
- **Bloqueos:** El consumo de respuestas de `GET /records/{id}/notes` y `POST /records/{id}/notes` espera schema oficial; el request de creación y el servicio DELETE pueden implementarse con la información disponible. Pruebas reales de escritura esperan TASK-04.
- **Estado verificado:** `services/notes.ts` implementa GET/POST sin mapear respuestas no documentadas y DELETE por `note_id`; `NoteCreate` tipa el payload. TypeScript y ESLint pasan. No se realizaron escrituras a la API.

### TASK-09 — Traducir estados y etapas

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Representar valores API con las etiquetas españolas exactas sin alterar los valores enviados al backend.
- **Archivo nuevo:** `utils/status-stage-labels.ts`; consultar equivalencias en `specs.md` y briefing.
- **Dependencias:** TASK-05.
- **AC:** AC-05; soporte visual de AC-02, AC-06 y AC-07.
- **Verificación:** Cuatro equivalencias de estado, cinco de etapa y valores internos preservados en requests.
- **Bloqueos:** Si OpenAPI contradice un valor aprobado, pedir aclaración; no inventar una traducción.

## Fase C: Interfaz por flujo

### TASK-10 — Sustituir el cascarón de starter

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Fijar idioma, metadatos y navegación compartida coherente con Brasaland/People & Talent, sin alterar identidades, cargos ni responsabilidades.
- **Archivos existentes:** `app/layout.tsx`, `app/globals.css`.
- **Archivo nuevo:** `components/app-navigation.tsx`, justificado por navegación común a las rutas.
- **Dependencias:** TASK-01; consultar guías locales de Next.js antes de modificar App Router. No depende del contrato ni de TASK-03/TASK-04.
- **AC:** soporte de AC-01.
- **Verificación:** Metadata/idioma, enlaces App Router y presentación escritorio/móvil.
- **Bloqueos:** Consultar antes de una dependencia o patrón estructural nuevo.

### TASK-11 — Implementar listado y estados de lectura

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Sustituir el starter de `/` y presentar nombre completo, puesto, estado y etapa con estados carga/error/vacío distinguibles, respetando la ausencia del schema de respuesta GET.
- **Archivos existentes:** `app/page.tsx`, `planning/tasks.md`.
- **Archivo nuevo:** `components/records/record-list.tsx`, para separar presentación y estados de la ruta.
- **Dependencias:** TASK-07, TASK-09 y TASK-10; no depende de TASK-03/TASK-04.
- **AC:** AC-01, AC-02, AC-13, AC-14, AC-18 y AC-19.
- **Implementación acotada:** En modo `mock://tracker`, mostrar explícitamente el fixture local sintético; no se presenta como respuesta de API ni se amplía TASK-04. En modo API real, usar `GET /records`, consumir el envelope observado `{ data, total, page, limit }` como páginas de `RecordOut`, recorrer todas las páginas y aplicar búsqueda/filtros en cliente.
- **Verificación:** TypeScript, lint y build; el GET de solo lectura confirmó cinco páginas y 100 IDs únicos. El smoke HTTP local confirmó la ruta demo y las etiquetas. La usuaria comprobó manualmente en Edge, modo demo, que el listado se muestra; queda pendiente la verificación visual del listado alimentado por la API real.
- **Bloqueos:** El OpenAPI no declara el schema oficial GET, pero la usuaria autorizó asumir la estructura esperada; el consumo real queda implementado con la forma observada, sin bloqueo de implementación. La verificación interactiva permanece pendiente.
- **Estado:** Implementación completada para el flujo real y demo; verificación parcial, pendiente; aprobación pendiente.

### TASK-12 — Añadir búsqueda y filtros con URL

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Buscar por nombre/email mediante `q` y filtrar estado/etapa mediante `status` y `stage` en la URL de interfaz, usando `useSearchParams` sin recarga. Mantener estas keys desacopladas de los parámetros backend: mapear solo en el adaptador según el contrato aplicable; aplicar filtros localmente cuando ese contrato no documente parámetros equivalentes.
- **Archivos existentes:** `app/page.tsx`, `components/records/record-list.tsx`.
- **Archivo nuevo:** `components/records/record-list-controls.tsx`, para aislar controles cliente/URL.
- **Dependencias:** TASK-03 (decisión aprobada y documentada) y TASK-11. No depende de TASK-04.
- **AC:** AC-03, AC-04, AC-15 y AC-20.
- **Verificación:** URL inicial restaura controles/resultados para `q`, `status` y `stage`; controles sincronizan la URL; búsqueda vacía conserva filtros; no hay recarga completa ni reenvío directo de las keys de UI al backend.
- **Bloqueos:** Requiere el listado de TASK-11. La decisión de keys ya está resuelta en TASK-03; no asumir parámetros del backend propio antes de contar con su contrato.
- **Implementación acotada:** Los controles actualizan `q`, `status` y `stage` mediante navegación cliente y filtran localmente el fixture de demostración por nombre/email, estado y etapa. Se preservan otros query params; estas keys no se envían a la API. En modo API real, los controles/resultados siguen bloqueados por el schema de `GET /records` sin documentar.
- **Comprobaciones estáticas y de ejecución:** `npx tsc --noEmit`, ESLint de los tres módulos tocados y carga directa de `/?q=Ada&status=received&stage=pending`; la ruta mostró solo las diez candidaturas que coinciden en la muestra y mantuvo la identificación de demo.
- **Comprobación manual en navegador:** La usuaria informa que en Microsoft Edge, modo demo/mock, probó interactivamente el listado, la búsqueda por nombre/email y los filtros por estado/etapa mediante la URL, sin recarga completa. No se probó el filtrado con datos cargados de API real.
- **Estado:** Implementación y verificación manual de búsqueda/filtros completadas para el modo de demostración local; aprobación pendiente.

### TASK-13 — Implementar detalle de candidatura

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Crear vista por ID con nombre, email, teléfono, puesto, LinkedIn, enlace al CV, años de experiencia, estado, etapa y fecha de aplicación.
- **Archivo existente:** `components/records/record-list.tsx`.
- **Archivos nuevos:** `app/candidates/[id]/page.tsx`, `components/candidates/candidate-detail.tsx`.
- **Dependencias:** TASK-07, TASK-09 y TASK-10; no depende de TASK-03/TASK-04.
- **AC:** AC-01, AC-06, AC-13, AC-14, AC-18 y AC-19.
- **Verificación:** GET ID válido/error/no encontrado, mapeo de campos oficiales, etiquetas y enlaces a edición/notas.
- **Bloqueos:** El OpenAPI no declara el schema oficial de `GET /records/{id}`; por instrucción de la usuaria se asume una respuesta `RecordOut`, forma que confirmó el GET de solo lectura.
- **Implementación acotada:** El listado enlaza mediante `Link` de Next.js. En `mock://tracker`, el detalle muestra el fixture sintético con identificación de demo; en modo API real consume `GET /records/{id}` como `RecordOut` y presenta todos sus campos, incluidos ID, notas_count y updated_at. El PATCH está implementado en ambos modos según TASK-14, pero no se probó interactivamente en Edge durante esta verificación.
- **Comprobaciones realizadas:** TypeScript, ESLint, `next build`, rutas locales para ID existente/no encontrado y GET real sanitizado que confirmó las claves de `RecordOut`. Las rutas dinámicas usan `Suspense` para Cache Components de Next.js 16.
- **Comprobación manual en navegador:** La usuaria informa que abrió el detalle en Edge, modo demo/mock. Esto no equivale a una comprobación visual del detalle cargado desde la API real.
- **Pendiente de verificación:** Verificar visualmente el detalle con datos de API real y completar cualquier caso de ID/error que no se haya cubierto manualmente. No se hicieron escrituras reales.
- **Estado:** Implementación completada para detalle demo y API real; verificación parcial, pendiente; aprobación pendiente.

### TASK-14 — Actualizar estado/etapa desde detalle

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Aplicar cambios mediante PATCH y reflejarlos sin recarga, tanto en demo como en API real.
- **Archivo existente:** `app/candidates/[id]/page.tsx`; componente editor separado en `components/candidates/candidate-detail.tsx`.
- **Archivos afectados por refactorización:** `components/candidates/candidate-detail.tsx` → extraídos `candidate-info.tsx` y `candidate-progress.tsx`.
- **Dependencias:** TASK-07, TASK-09 y TASK-13. TASK-04 no bloquea implementación.
- **AC:** AC-07, AC-14 y AC-15.
- **Verificación:** Payload PATCH oficial, valores internos en request, estados pendiente/error/éxito y vista sincronizada; prueba real solo bajo TASK-04.
- **Bloqueos:** Contrato TASK-02 para implementar; TASK-04 solo para prueba real.
- **Implementación completa (ambos modos):**
  - `candidate-detail.tsx` (~70 líneas) es ahora orquestador: gestiona RemoteState, savedCandidate, el efecto GET con `active` flag, y renderiza condicionalmente loading/error/detalle. Pasa `handleSaved` a CandidateProgress para sincronizar datos tras PATCH.
  - `candidate-info.tsx` (~110 líneas, nuevo): presentacional. Recibe `candidate` y `isLocalDemo`. Muestra todos los campos del detalle y la etiqueta de demo.
  - `candidate-progress.tsx` (~115 líneas, nuevo): gestiona `draftState`, `saveState` y la lógica PATCH. Recibe `candidate`, `onSaved`. Llama a `onSaved(updatedCandidate)` tras PATCH exitoso para sincronizar selectores y datos visibles.
  - `NotesPanel` sin cambios funcionales (~300 líneas, inalterado).
- **Protecciones aplicadas:**
  1. Subárbol de detalle envuelto en `<div key={id}>`. Al cambiar de ID, React desmonta y reinicializa todos los estados de los subcomponentes.
  2. Efecto GET con patrón `active` flag (se conserva del código original). El cleanup pone `active = false`.
  3. PATCH pendiente de componente desmontado: CandidateProgress no expone el ID por separado. Si el componente se desmonta durante un `await updateRecord`, React ignora silenciosamente la llamada a `onSaved` en un componente desmontado. El estado `savedCandidate` en CandidateDetail está asociado al ID, por lo que aunque una respuesta tardía llegara, al renderizar se compara `savedCandidate?.id === id`.
- **Comprobaciones realizadas:** TypeScript (`npx tsc --noEmit`), ESLint (`npm run lint`) y `npm run build` pasan. Carga HTTP local de detalle demo con controles visibles y mensaje de notas condicional. Revisión de diff confirma que solo se extrajo funcionalidad sin cambios en contratos, funcionalidades o estilos.
- **Pendiente de verificación:**
  - Probar PATCH en demo: guardar estado/etapa y confirmar que selectores y datos visibles se actualizan.
  - Probar navegación A → B → A: no debe mostrar datos de la candidatura anterior ni conservar estados.
  - Probar PATCH pendiente durante navegación: iniciar guardado, navegar a otra candidatura antes de que termine, y confirmar que no hay errores ni actualizaciones incorrectas.
  - Probar PATCH real contra API cuando se autorice.
- **Estado:** Implementación completada para ambos modos (demo + API real) con refactorización (extracción de CandidateInfo y CandidateProgress); verificación parcial, pendiente; aprobación pendiente.

### TASK-15 — Consultar notas en detalle

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Mostrar notas únicamente en detalle (API real), con carga/error/vacío.
- **Archivo existente:** `app/candidates/[id]/page.tsx`.
- **Archivo nuevo:** `components/candidates/notes-panel.tsx`, justificado por el bloque funcional del detalle.
- **Dependencias:** TASK-08 y TASK-13; no depende de TASK-03/TASK-04.
- **AC:** AC-08, AC-13, AC-14 y AC-18.
- **Verificación:** GET documentado y notas ausentes del listado.
- **Bloqueos:** El schema de respuesta de `GET /records/{id}/notes` no está declarado; se usó tipo local `NoteOut { id: string; content: string }` basado en la respuesta observada, no en contrato oficial.
- **Implementación completa (solo API real):**
  - `notes-panel.tsx` renderiza solo cuando `isLocalDemo === false` desde `candidate-detail.tsx`.
  - Estados: `NotesState` (loading/ready/error) con mensajes en español.
  - Efecto con patrón `active` flag para evitar actualizaciones tras desmontaje.
  - En modo demo se muestra el mensaje «Las notas solo están disponibles con la API real.», sin cargar el panel.
- **Comprobaciones realizadas:** TypeScript (`npx tsc --noEmit`), ESLint (`npm run lint`) y `npm run build` pasan.
- **Comprobación manual en navegador:** La usuaria informa que en Edge, modo demo/mock, solo comprobó el aviso de que las notas están disponibles con la API real; no se ejecutó GET de notas.
- **Pendiente de verificación:** Probar GET de notas en la UI conectada a la API real. Verificación y aprobación pendientes.
- **Estado:** Implementación completada para API real con GET; verificación parcial, pendiente; aprobación pendiente.

### TASK-16 — Crear y eliminar notas

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Añadir (POST) y borrar (DELETE) notas con feedback y actualización sin recarga, solo en API real.
- **Archivos existentes:** `components/candidates/notes-panel.tsx`, `services/notes.ts`.
- **Dependencias:** TASK-08 y TASK-15. TASK-04 no bloquea implementación.
- **AC:** AC-09, AC-14 y AC-15.
- **Verificación:** Body/identificador de borrado oficiales, vista actualizada y errores gestionados; escritura real solo con autorización TASK-04.
- **Bloqueos:** El request de creación y el endpoint/método de borrado están documentados; el render del resultado creado y la selección de `note_id` para borrar dependen del schema de respuestas de notas aún no documentado. Pruebas reales esperan TASK-04.
- **Implementación completa (solo API real):**
  - POST: formulario con textarea, botón «Añadir nota», usa `createNote(recordId, { content })` con `NoteCreate`. Éxito: limpia input e incrementa `refreshTrigger` para recargar. Error: conserva el contenido del textarea.
  - DELETE: botón por nota, usa `deleteNote(recordId, noteId)`. Éxito: incrementa `refreshTrigger`. Error: mantiene la nota visible.
  - Estados: `CreateState` (idle/saving/error), `DeleteState` (idle/deleting/error).
  - `refreshTrigger` (contador) provoca re-ejecución del efecto de carga tras cada operación exitosa.
  - El mock (`api-mock.ts`) NO se modificó; POST/DELETE de notas no persisten datos en demo.
- **Comprobaciones realizadas:** TypeScript (`npx tsc --noEmit`), ESLint (`npm run lint`) y `npm run build` pasan.
- **Comprobación manual en navegador:** En el modo demo comprobado en Edge no se mostró el panel de notas y solo apareció el aviso; no se probaron GET/POST/DELETE de notas.
- **Pendiente de verificación:** Probar listado, creación y eliminación de notas desde la UI conectada a la API real, sin ejecutar escrituras reales hasta contar con autorización. Verificación y aprobación pendientes.
- **Estado:** Implementación completada para API real con POST y DELETE; verificación parcial, pendiente; aprobación pendiente.

### TASK-17 — Registrar candidaturas con validación

- [x] Implementación
- [x] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Crear formulario de alta con campos/validaciones oficiales y feedback de envío.
- **Archivos nuevos:** `app/candidates/new/page.tsx`, `components/candidates/candidate-form.tsx`; este formulario se comparte con edición.
- **Dependencias:** TASK-05, TASK-07 y TASK-10. El OpenAPI de TASK-02 documenta `RecordCreate` y la respuesta `RecordOut`; TASK-04 no bloquea implementación.
- **AC:** AC-01, AC-10, AC-12, AC-14, AC-15, AC-16 y AC-18.
- **Verificación:** Campos/payload oficiales, validación, pending/éxito/error, conservación de datos ante error y navegación; POST según TASK-04.
- **Bloqueos:** Campos oficiales TASK-02; prueba real TASK-04.
- **Bloqueos:** Ninguno contractual para alta; prueba real de POST según TASK-04.
- **Estado verificado:** `app/candidates/new/page.tsx` y `components/candidates/candidate-form.tsx` implementan el formulario con los campos y payload `RecordCreate`, validación requerida y estados pending/éxito/error. Los errores conservan los datos. TypeScript, ESLint, `next build` y GET local de la ruta (HTTP 200) pasan.
- **Comprobación manual en navegador:** La usuaria informa que en Microsoft Edge, modo demo/mock, probó validación y envío del formulario; el POST mock tuvo éxito. Esta prueba no fue contra la API real.

### TASK-18 — Editar candidaturas mediante PUT

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Cargar registro y guardar mediante PUT sin recarga usando el formulario compartido.
- **Archivos existentes:** `components/candidates/candidate-form.tsx`, `components/candidates/candidate-detail.tsx`.
- **Archivos nuevos:** `app/candidates/[id]/edit/page.tsx`, `components/candidates/candidate-edit-form.tsx`.
- **Dependencias:** TASK-02, TASK-07, TASK-13 y TASK-17. TASK-04 no bloquea implementación.
- **AC:** AC-01, AC-11, AC-12, AC-13, AC-14, AC-15, AC-16 y AC-18.
- **Verificación:** GET/prellenado, método/payload PUT oficial, feedback, actualización y navegación; prueba real según TASK-04.
- **Bloqueos:** Contrato TASK-02 para implementar; TASK-04 para prueba real.
- **Implementación completa (ambos modos):**
  - `candidate-edit-form.tsx`: `RemoteState` con loading/ready(RecordOut)/error; efecto con `active` flag; GET interpreta respuesta `RecordOut` y activa `ready`.
  - En modo API real: cuando `ready`, renderiza `<CandidateForm initialValues={loadedRecord} onSubmit={r => replaceRecord(id, r)} submitLabel="Guardar cambios" />` con feedback de éxito/error y enlace de retorno al detalle.
  - En `mock://tracker`: carga el fixture local, rellena el formulario compartido y guarda con `replaceRecord`/PUT, mostrando éxito/error y enlace de retorno al detalle (sin cambios).
- **Comprobaciones realizadas:** TypeScript, ESLint, `next build` y carga HTTP local de un ID del fixture (campos prellenados) y uno ausente. No se realizó PUT interactivo ni escritura real.
- **Comprobación manual en navegador:** La usuaria informa que abrió en Edge, modo demo/mock, un formulario de edición con los datos precargados; no lo guardó.
- **Pendiente de verificación:** Probar el guardado PUT en navegador contra el mock y confirmar la actualización visible. No se realizó PUT real; la verificación y aprobación permanecen pendientes.
- **Estado:** Implementación completada para el modo de demostración local; verificación parcial, pendiente; aprobación pendiente.

## Fase D: Aceptación integral

### TASK-19 — Verificación integral y cierre trazable

- [x] Implementación
- [ ] Verificación
- [ ] Aprobación de la usuaria
- **Objetivo:** Recorrer los flujos y verificar AC-01..AC-20 sin ampliar el producto.
- **Archivos:** App completa y este registro para resultados; no añadir runner/dependencias salvo aprobación.
- **Dependencias:** Tareas de implementación pertinentes, incluida TASK-12. Verificación de URL requiere TASK-03 (decisión documentada) y TASK-12 (comportamiento implementado); pruebas reales de escritura requieren TASK-04. El trabajo no relacionado puede verificarse antes.
- **AC:** AC-01..AC-20.
- **Verificación:** Desde la app ejecutar `npm run lint`, `npx tsc --noEmit`, `npm run build`; revisar navegación, listado, búsqueda/filtros/URL, detalle, estados, notas, alta/edición, requests, etiquetas y ausencia de recarga completa. Sin framework de tests configurado, no instalar uno.
- **Bloqueos:** No mutar API compartida sin autorización y datos designados. Criterios no verificables quedan pendientes.
- **Comprobaciones estáticas:** `npm run lint`, `npx tsc --noEmit` y `npm run build` pasan. El build reporta un warning de raíz Turbopack por lockfiles en raíz y en la aplicación; no impidió compilar.
- **Comprobaciones de ejecución:** Smoke HTTP en modo `mock://tracker`: `/`, `/candidates/new`, `/candidates/fixture-candidate-001`, `/candidates/fixture-candidate-001/edit` y `/?q=Ada&status=received&stage=pending` respondieron HTTP 200.
- **Comprobaciones manuales informadas por la usuaria:** En Microsoft Edge y modo demo/mock, se interactuó con listado, filtros, búsqueda y detalle; se comprobó el aviso de notas; se probó validación y envío de alta con POST mock exitoso; se abrió la edición con datos precargados, sin guardar. No se probaron PATCH, PUT, CRUD de notas ni escrituras contra la API real. Estas son pruebas manuales de la usuaria, no ejecuciones automáticas ni pruebas atribuidas a Copilot.
- **Ajuste durante la verificación:** El primer build falló porque las rutas dinámicas accedían a `params` fuera de `Suspense`; se añadieron fronteras con fallback en detalle y edición. El build repetido terminó correctamente y generó las rutas dinámicas con prerender parcial.
- **Pendiente para cierre:** Verificar visualmente listado y detalle conectados a API real; probar PATCH y PUT desde la UI en el mock; probar notas conectadas a API real y sus estados. No se realizaron escrituras contra la API real. TASK-04 conserva verificación pendiente para las comprobaciones interactivas restantes del mock. TASK-11/13 mantienen pendiente la comprobación visual con datos de API real; TASK-14/16/18 mantienen pendiente la interacción de escritura correspondiente. TASK-19 sigue parcialmente verificada y pendiente de aprobación.
- **Estado:** Verificación parcial; no cerrar aceptación integral hasta resolver los bloqueos anteriores y completar las pruebas manuales autorizadas.

## Fuera de alcance

Backend/proxy propio, modificar el contrato académico, duplicar/mover la app, librerías externas de estado, cambios a briefing/contexto/specs/banco de memoria, y convertir debounce o historial por pulsación en requisitos.
