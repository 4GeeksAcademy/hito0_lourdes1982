# Talent Pipeline Tracker: Plan de implementación

## Propósito y alcance

Implementar la especificación aprobada dentro de la aplicación existente `uis/talent-pipeline-tracker`, Next.js App Router, React y TypeScript. El frontend consume la API académica válida en `https://playground.4geeks.com/tracker/api/v1`; no se implementa ni sustituye por backend propio. `specs.md` y `README.md` permanecen en la raíz de la aplicación. La especificación funcional y los documentos fuente conservan sus responsabilidades; este plan ordena el trabajo y `tasks.md` mantiene su seguimiento.

## Decisiones y límites aprobados

- No trasladar ni duplicar la aplicación, ni añadir Redux, Zustand, Jotai u otra librería externa de estado.
- No inventar campos, tipos, schemas, payloads, respuestas, parámetros backend o errores. El OpenAPI oficial es la única fuente contractual.
- Los estados y etapas se envían a la API con valores internos y se presentan con las etiquetas españolas de `specs.md`.
- No alterar identidades, cargos ni responsabilidades corporativas.
- No modificar las fuentes de requisitos ni el banco de memoria, salvo la corrección puntual autorizada de la ruta DELETE de notas para alinearla con OpenAPI; no alterar el resto de requisitos.
- Utilizar el `NEXT_PUBLIC_API_URL` existente en `.env.local`, sin reemplazarlo, duplicarlo ni exponer otras variables. Proteger `.env.local` raíz con Git ignore. Si Next no puede consumirlo desde la app anidada sin copiar/mover/duplicar el valor, detenerse y pedir decisión.
- Las query keys de interfaz aprobadas son `q` (búsqueda), `status` (filtro de estado) y `stage` (filtro de etapa). Son estado de URL de la UI, no parámetros backend; cualquier traducción debe ser explícita en el adaptador y ajustarse al contrato del backend aplicable. La decisión está documentada en `specs.md`; la implementación de los controles sigue en TASK-12.
- Las cinco operaciones de escritura se prueban en desarrollo con el adaptador `mock://tracker`, que no contacta la API compartida. Su estado solo persiste en memoria mientras vive el módulo y se vuelve a sembrar desde el fixture al reinicializarse. Las notas no se almacenan ni actualizan `notes_count`; PUT/PATCH no actualizan `updated_at`. El adaptador no implementa GET ni define schemas de respuesta GET. El fixture `RecordOut` se usa para la demostración local y como base de respuestas de escritura documentadas, nunca como respuesta inferida de `GET /records`; los payloads mantienen sus tipos `RecordCreate`, `RecordPatch` y `NoteCreate`. La respuesta de POST de nota sigue sin schema OpenAPI y no se interpreta. No hacer escrituras reales a la API compartida.
- La inspección del OpenAPI debe preceder a tipos y operaciones que dependan del contrato. Si un detalle no se puede verificar, documentar exactamente cuál y detener solo las tareas dependientes.
- Las guías locales instaladas de Next.js deben consultarse antes de modificar APIs/rutas. Toda nueva dependencia o patrón estructural requiere consulta previa.

## Secuencia de tareas

La ejecución detallada, los archivos, dependencias, AC, verificaciones y estados individuales viven en [`tasks.md`](./tasks.md). La secuencia aprobada es:

1. Organización y seguimiento: TASK-01.
2. Decisiones y fuentes: TASK-02 OpenAPI y sincronización de la ruta DELETE de notas autorizada; TASK-03 claves URL; TASK-04 mocks locales de escritura. TASK-03 y TASK-04 se resuelven independientemente de TASK-02 cuando no requieran contrato.
3. Contrato y lógica compartida: TASK-05 tipos (requiere TASK-02), TASK-06 conexión/transporte (requiere `NEXT_PUBLIC_API_URL`, no las decisiones 02–04), TASK-07 servicios de candidaturas, TASK-08 servicios de notas y TASK-09 etiquetas.
4. Interfaz: TASK-10 shell, TASK-11 listado, TASK-12 búsqueda/filtros, TASK-13 detalle, TASK-14 actualización de estado/etapa, TASK-15 consulta de notas, TASK-16 gestión de notas, TASK-17 alta y TASK-18 edición. Cada dependencia concreta está en `tasks.md`; los flujos que no dependen de claves URL ni de escritura real pueden avanzar.
5. Aceptación integral: TASK-19, con criterios AC-01..AC-20 y comprobaciones de lint, TypeScript, build y flujos de usuario.

## Registro de cambios de IDs

Respecto de la propuesta previa, TASK-01 conserva su ID; la anterior TASK-02 se divide en TASK-02, TASK-03 y TASK-04; las anteriores TASK-03..TASK-17 pasan a TASK-05..TASK-19. No se eliminan requisitos ni tareas.

## Aprobación y estado

Cada tarea conserva tres estados separados: implementación, verificación y aprobación de la usuaria. Todas empiezan pendientes. Editar un archivo o pasar checks no equivale a aprobación; no cerrar una tarea sin confirmación expresa. Mantener el historial e IDs al actualizar `tasks.md`.

## Fuera de alcance

Backend o proxy propio; modificación del contrato académico; traslado o duplicación de la app; librerías externas de estado; cambios a briefing, contextos, `specs.md` o banco de memoria; convertir debounce o historial por pulsación en requisitos.
