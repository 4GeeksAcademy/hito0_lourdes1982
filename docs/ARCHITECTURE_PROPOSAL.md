# Propuesta de arquitectura del backend de Brasaland

**Estado:** propuesta técnica para revisión del CTO. No constituye por sí misma aprobación de presupuesto, alcance funcional, proveedor o reglas de negocio.

## 1. Resumen ejecutivo

Se propone un backend central de Brasaland desarrollado con FastAPI, organizado por dominios de negocio y capas de responsabilidad. Next.js y FastAPI serán aplicaciones separadas dentro del monorepo. En los flujos protegidos, Next.js actuará como intermediario del navegador y FastAPI validará identidad, autorización, datos y reglas de negocio.

Brasaland todavía no dispone de una base de datos corporativa centralizada. El backend deberá diseñar y gestionar los modelos, relaciones, persistencia y operaciones de negocio de la información central. Los sistemas POS son fuentes externas de ventas; sus formatos y mecanismos de integración no formarán parte del modelo interno de Ventas.

Para ventas recibidas desde POS se recomienda provisionalmente un procesamiento asíncrono recuperable mediante una bandeja de entrada durable en la persistencia central, sin incorporar inicialmente un broker externo. Un proceso de aplicación coordinará Ventas, Menú/Recetas e Inventario. La venta, la composición utilizada, sus movimientos de inventario y el estado de procesamiento se confirmarán en una transacción local cuando puedan resolverse en la persistencia central. La idempotencia, trazabilidad y recuperación son criterios iniciales; las reglas de consumo siguen pendientes de Brasaland.

### Convención de estado

- **Consolidada:** criterio arquitectónico acordado para mantener.
- **Recomendada provisionalmente:** propuesta técnica razonada, pendiente de validación cuando corresponda.
- **Pendiente de información de Brasaland:** requiere requisitos, contratos o reglas reales del negocio.
- **Aplazable:** detalle que puede decidirse al implementar el módulo afectado, sin alterar la arquitectura general.

## 2. Contexto, alcance y supuestos

### Hechos del proyecto

El [briefing corporativo](../CONTEXT.es.md) describe 14 restaurantes propios en Colombia y Florida, sistemas POS diferentes por país, procesos manuales de compras, información fragmentada y poca visibilidad consolidada. También identifica necesidades en operaciones, compras, marketing/clientes, personas y formación/calidad. Estas cifras y necesidades proceden de los documentos de contexto y no son telemetría verificada del sistema.

El [briefing de operaciones de Hito 2](../BRIEFING.md) y el paquete [`brasaland-utils`](../packages/brasaland-utils/README.md) contienen modelos y cálculos educativos para locales, menú, ventas, desperdicio y métricas. No son un contrato de producción ni un modelo relacional completo. El [Talent Pipeline Tracker](../uis/talent-pipeline-tracker/README.md) es un frontend de ejercicio que consume la API académica externa; no es cliente de la futura API corporativa.

El [README de servicios](../services/README.es.md) reserva `services/` para backends y workers, pero actualmente no contiene una implementación de la API central de Brasaland.

### Alcance de esta propuesta

La propuesta cubre estructura backend, dominios, API REST conceptual, integración POS, persistencia, identidad, comunicación con Next.js, seguridad, riesgos y decisiones pendientes. No fija esquemas de datos completos, contratos POS, proveedor de identidad, tecnología de base de datos ni el alcance aprobado de la primera versión.

La propuesta personal de automatización de compras en [CONTEXT-Brasaland-briefing.es.md](../CONTEXT-Brasaland-briefing.es.md) se conserva como propuesta, no como prioridad corporativa aprobada. Del mismo modo, las capacidades de IA descritas en el briefing no se consideran parte del alcance inicial sin confirmación.

## 3. Decisiones arquitectónicas

### 3.1 Enfoque

**Consolidada:** backend único con FastAPI, organizado por dominios y capas. Se separan responsabilidades entre routers, esquemas HTTP, servicios de aplicación, lógica de dominio, repositorios e integraciones; solo se crean los módulos necesarios para funcionalidades aprobadas.

**Consolidada:** se aplican puertos y adaptadores en los límites de integraciones externas que lo justifiquen, especialmente los POS. Los adaptadores traducen contratos externos al modelo interno; las reglas de negocio no dependen de nombres, formatos ni estados particulares de un proveedor.

**Consolidada:** Serverless no es la arquitectura principal. Puede evaluarse más adelante para procesos acotados si requisitos reales de ejecución lo justifican.

### 3.2 Justificación

La estructura por dominios y capas mantiene las responsabilidades cercanas a los procesos de Brasaland: ventas, inventario, menú/recetas, compras, personas, clientes, locales y analítica. Un backend único permite empezar con despliegue y transacciones centralizadas sin introducir coordinación entre servicios antes de conocer volumen, disponibilidad o límites organizativos.

MVC puede describir la relación entre datos, control y presentación, pero no resuelve por sí solo los límites de dominios y la variación de POS. La arquitectura por capas aclara responsabilidades internas; los puertos y adaptadores protegen los límites externos. En esta propuesta se combinan esas ideas de manera selectiva, sin imponer interfaces o archivos que no aporten valor.

Serverless describe principalmente el modo de ejecución, no los límites de dominio ni el modelo de ventas e inventario. Se reserva como opción para trabajos concretos si su perfil operativo lo justifica.

## 4. Dominios y responsabilidades

Los dominios identificados son ámbitos de análisis, no una obligación de implementar todo desde la primera versión.

| Dominio                          | Responsabilidad conceptual                                                                                         | Situación y dependencias relevantes                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locales                          | Identidad y datos de restaurantes, país y atributos requeridos por los procesos.                                   | Modelo educativo `Location`; falta diseñar el modelo corporativo. Ventas e Inventario referencian locales.                                                    |
| Menú y Recetas                   | Productos vendibles, composición y versiones de recetas, cuando se apruebe ese alcance.                            | Hay un modelo educativo de menú; no existe composición completa de ingredientes. Ventas e Inventario necesitan una composición vigente para calcular consumo. |
| Ventas                           | Registrar ventas normalizadas recibidas de POS, líneas, origen y cambios de estado; ofrecer consultas autorizadas. | Hay `SaleTransaction` educativa, no contrato de producción ni integración. Requiere adaptadores POS y coordina efectos de inventario.                         |
| Inventario                       | Gestionar artículos almacenables, existencias por local y movimientos.                                             | Necesidad descrita, pero unidades, saldos y reglas faltan. Recibe solicitudes de Ventas y, si se define, de recepción de Compras.                             |
| Desperdicio                      | Registrar y consultar desperdicio según reglas operativas aprobadas.                                               | Hay modelo educativo `WasteRecord`; falta acordar relación con existencias y coste.                                                                           |
| Compras y Proveedores            | Gestionar proveedores, precios, pedidos y recepciones según alcance.                                               | Necesidad de visibilidad consolidada documentada; gestión automatizada de propuestas es una propuesta personal pendiente.                                     |
| Clientes, Pedidos y Fidelización | Gestionar cuentas, pedidos, historial y programa de fidelización si se aprueba su implementación.                  | Necesidades futuras documentadas; faltan procesos, privacidad y reglas de puntos.                                                                             |
| Personas                         | Gestionar las operaciones internas de RRHH que se aprueben, como ausencias y onboarding.                           | El Tracker de candidaturas es un ejercicio aparte y consume API académica externa. No se integra automáticamente en este backend.                             |
| Formación y Calidad              | Consultar y mantener recetas/procedimientos y materiales de formación según alcance.                               | Necesidad documentada; versiones, idiomas y distribución requieren definición.                                                                                |
| Analítica y Alertas              | Exponer indicadores, informes y alertas basados en datos de los dominios.                                          | Necesidades de negocio documentadas; definiciones de métricas y fuentes faltan. No es fuente de verdad para modificar operaciones.                            |

## 5. Estructura interna FastAPI

El siguiente árbol es ilustrativo. No exige crear directorios vacíos ni obliga a implementar todos los dominios. Los repositorios de persistencia son implementaciones de infraestructura; los puertos pertenecen al dominio consumidor cuando se necesite desacoplar una capacidad.

```text
services/
  brasaland-api/
    README.md
    app/
      main.py
      config.py
      dependencies.py
      api/
        v1/
          router.py
      domains/
        sales/
          router.py
          schemas.py
          service.py
          domain.py
          ports.py
        inventory/
          router.py
          schemas.py
          service.py
          domain.py
          ports.py
        menu_recipes/
          router.py
          schemas.py
          service.py
          domain.py
          repository.py
        locations/
          router.py
          schemas.py
          service.py
      integrations/
        pos/
          <provider-a>/
            adapter.py
            mapper.py
          <provider-b>/
            adapter.py
            mapper.py
      infrastructure/
        db/
          session.py
          unit_of_work.py
        persistence/
          sales_repository.py
          inventory_repository.py
          menu_repository.py
        inbound_events/
          repository.py
      workers/
        pos_event_processor.py
    tests/
      domains/
      integrations/
```

Los nombres de POS son marcadores, no sistemas identificados. `domain.py`, `ports.py`, repositorios, `unit_of_work.py` y worker solo se incorporan cuando una regla o caso de uso los justifique. El árbol no decide ORM, gestor de migraciones, base de datos, cola ni servidor de tareas.

### 5.1 Responsabilidad de módulos

- **`main.py`:** construir la aplicación e incluir el router raíz.
- **`api/v1/router.py`:** componer los routers de la versión API. El prefijo/versionado es una propuesta para mantener contratos evolucionables.
- **`router.py`:** límites HTTP del dominio: rutas, validación de parámetros y selección de respuesta. No contiene coordinación de negocio extensa ni consultas directas a tablas.
- **`schemas.py`:** modelos Pydantic de entrada y salida HTTP. Son contratos externos y pueden diferir de entidades internas o persistentes.
- **`service.py`:** casos de uso y coordinación de operaciones dentro del dominio. Si un proceso atraviesa dominios, el servicio de aplicación coordinador invoca operaciones públicas de los dominios participantes.
- **`domain.py`:** conceptos e invariantes de negocio que tengan valor independiente de HTTP o persistencia. No se crea por convención cuando no hay reglas propias.
- **`ports.py`:** contratos que un dominio necesita de infraestructura externa o de un recurso que conviene sustituir en pruebas. No se crean interfaces por cada función sin necesidad real.
- **Repositorios:** encapsulan lectura y escritura de los datos que pertenecen a un dominio. No definen reglas de consumo, autorización o cálculo.
- **`integrations/pos/`:** recepción/consulta por proveedor, autenticación de sistema, validación del formato externo y mapeo al modelo interno.
- **`db/session.py`:** ciclo de vida de conexión/sesión. No contiene consultas específicas ni reglas de dominio.
- **`unit_of_work.py`:** opcional; agrupa repositorios bajo una transacción local cuando un caso de uso necesita confirmar varias escrituras de forma atómica.
- **`dependencies.py`:** composición de dependencias compartidas de aplicación, como configuración o recursos de sesión. Dependencias específicas de dominio se definen cerca de sus routers/casos de uso cuando convenga.
- **`workers/`:** mecanismo recuperable para procesar eventos durables. Permanece en el mismo backend y no presupone microservicio o broker externo.

### 5.2 Modelos y persistencia

Se diferencian tres representaciones:

1. **Esquemas API:** validan y documentan entrada/salida HTTP.
2. **Modelos de dominio:** expresan conceptos e invariantes internas cuando hacen falta.
3. **Modelos de persistencia:** reflejan cómo se almacena la información en la tecnología que finalmente se elija.

**Recomendada provisionalmente:** mantener esquemas API separados de modelos persistentes. Crear modelos de dominio cuando protejan reglas reales o permitan aislar formatos externos. No duplicar estructuras sin beneficio ni exponer automáticamente campos de almacenamiento en la API.

Brasaland será responsable de sus modelos corporativos. Las entidades y relaciones deben derivarse de procesos confirmados. Los modelos TypeScript educativos de `brasaland-utils` son referencia contextual, no esquema de base de datos definitivo.

### 5.3 Repositorios y persistencia

**Recomendada provisionalmente:** evaluar inicialmente una persistencia operativa compartida, preferentemente relacional por las relaciones y necesidades transaccionales entre ventas, locales, productos y movimientos de inventario. No se selecciona producto ni proveedor.

El almacenamiento compartido no elimina límites lógicos: cada dominio es dueño de sus operaciones y repositorios. Ningún dominio importa directamente el repositorio de otro. Un servicio coordinador puede invocar operaciones explícitas y, si se necesita consistencia local, utilizar una unidad de trabajo que abarque repositorios con la misma transacción.

Separar almacenamiento se reevaluaría si requisitos confirmados de aislamiento, carga, disponibilidad, privacidad o evolución independiente lo justifican. No se presupone una base de datos por dominio.

## 6. Organización de routers y API REST

FastAPI expondrá las capacidades aprobadas mediante routers agrupados por dominio. Las rutas de abajo son el catálogo conceptual previamente trabajado, no contratos implementables aprobados. Los cuerpos, esquemas, filtros, códigos, respuestas, paginación y permisos deben especificarse antes de implementar cada operación.

| Router/dominio    | Operaciones REST propuestas                                                                                                                  | Acceso provisional                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `locations`       | `GET /locations`; `GET /locations/{location_id}`                                                                                             | Pendiente; distinguir proyección pública e interna.                                                                     |
| `menu`            | `GET /menu-items`; `GET /menu-items/{item_id}`; `POST /menu-items`; `PATCH /menu-items/{item_id}`                                            | Consultas pendientes de clasificación pública; cambios protegidos.                                                      |
| `sales`           | `GET /sales`; `GET /sales/{sale_id}`                                                                                                         | Protegido; autorización por ámbito. El ingreso POS entra por adaptador, no por una ruta genérica `POST /sales` asumida. |
| `waste`           | `GET /waste-records`; `POST /waste-records`                                                                                                  | Protegido.                                                                                                              |
| `inventory`       | `GET /inventory`; `POST /inventory-movements`                                                                                                | Protegido; movimientos sujetos a reglas aprobadas.                                                                      |
| `suppliers`       | `GET /suppliers`; `GET /suppliers/{supplier_id}`; `GET /suppliers/{supplier_id}/prices`; `POST /suppliers`; `PATCH /suppliers/{supplier_id}` | Protegido.                                                                                                              |
| `purchases`       | `GET /purchase-orders`; `GET /purchase-orders/{purchase_order_id}`; `POST /purchase-proposals`                                               | Protegido; propuestas de compra requieren validación de alcance.                                                        |
| `customers`       | `GET /customers/{customer_id}`; `PATCH /customers/{customer_id}`                                                                             | Protegido; el cliente solo debería operar sobre sus propios datos, sujeto a política.                                   |
| `customer_orders` | `POST /customer-orders`; `GET /customer-orders`; `GET /customer-orders/{order_id}`                                                           | Cuenta y acceso pendiente de definición.                                                                                |
| `loyalty`         | `GET /loyalty-accounts/{account_id}`                                                                                                         | Protegido.                                                                                                              |
| `people`          | `POST /leave-requests`; `GET /leave-requests`; `GET /absences`; `GET /onboarding-processes/{process_id}`                                     | Protegido; reglas y ámbitos laborales pendientes.                                                                       |
| `training`        | `GET /recipes`; `GET /recipes/{recipe_id}`; `GET /training-materials`                                                                        | Clasificación pública/interna pendiente.                                                                                |
| `analytics`       | `GET /analytics/sales`; `GET /analytics/people`; `GET /reports`; `GET /alerts`                                                               | Protegido; definiciones de métricas pendientes.                                                                         |

La integración POS puede recibir información entrante, consultar un proveedor o procesar lotes según el contrato. Su ruta, si existe, pertenece al adaptador y deberá autenticarse como sistema. No se publica una ruta final de ingreso hasta conocer si cada POS permite webhook, consulta o importación.

Las rutas de consulta de ventas no sustituyen endpoints de ingestión. Analítica consulta métricas derivadas; no duplica la responsabilidad de crear o modificar ventas. No se propone CRUD completo por defecto: cancelaciones, borrados y cambios requieren semántica y auditoría aprobadas.

### 6.1 Contrato HTTP

Cada operación debe definir parámetros de ruta/consulta, cuerpos, esquemas de entrada/salida, validación, códigos HTTP, formato de error, paginación y filtros. Se recomienda documentar la API mediante OpenAPI y alinear los tipos de Next.js con ese contrato mediante generación o comprobaciones de contrato. El contrato académico del Tracker no se reutiliza como contrato Brasaland.

## 7. Integración POS y procesamiento de ventas

### 7.1 Límite del adaptador

Cada POS se encapsula en un adaptador independiente. El adaptador autentica al sistema, entiende su transporte y esquema, valida la estructura externa, preserva las referencias de origen necesarias y traduce a una representación interna normalizada. Ventas no conoce el protocolo, los nombres de campos ni los estados propietarios del proveedor.

La arquitectura admite que un adaptador reciba eventos, consulte el sistema o importe lotes. La modalidad real se decide por contrato POS. Si un proveedor cambia su formato, el cambio debe limitarse al adaptador y al mapeo; el modelo y las reglas internas cambian solo si cambia un requisito real del negocio.

### 7.2 Procesamiento asíncrono recomendado

**Recomendada provisionalmente:** procesar asíncronamente las ventas recibidas. El patrón inicial usa una bandeja durable en la persistencia central y un mecanismo de procesamiento recuperable dentro del backend; no incorpora Kafka, RabbitMQ ni microservicios.

1. El adaptador recibe o consulta registros según permita el POS.
2. Valida y normaliza la información externa.
3. Registra durablemente el evento de origen y su identidad en una bandeja de entrada.
4. Confirma la recepción al POS solo si su contrato permite distinguir la recepción durable del procesamiento completo.
5. Un proceso de aplicación recupera eventos pendientes y coordina Ventas, Menú/Recetas e Inventario.
6. Cuando las operaciones caben en la persistencia central, una transacción local confirma conjuntamente la venta central, la composición/consumo aplicado, los movimientos y el estado procesado.
7. Si falla el procesamiento, el evento permanece recuperable para reintento sin duplicar la venta ni los movimientos.

Los estados deben distinguir **recibida**, **procesada**, **inventario actualizado** y **pendiente de resolución/recuperación**. Si Ventas se persiste en la misma transacción que los movimientos, “procesada” y “inventario actualizado” pueden confirmarse juntos; se conservan distinciones para recepción y resolución de excepciones. Si una futura modalidad asíncrona separa esos efectos, la diferencia debe ser explícita y observable.

La bandeja durable es un registro de recuperación, no una plataforma de mensajería. Un proceso del mismo backend puede reclamar eventos pendientes con control de concurrencia y reanudar después de reinicios. Su ejecución concreta (worker dentro del deployment o proceso controlado junto a la API) depende de las capacidades del entorno operativo.

**Salvedad:** los contratos POS deben confirmar si se puede dar ACK tras recepción durable antes de procesar. Si algún sistema requiere otra semántica, se adapta en ese conector sin cambiar el núcleo de Ventas.

### 7.3 Idempotencia, orden y recuperación

La bandeja conserva una identidad estable del sistema emisor y del evento/venta según las garantías reales del POS. Se recomienda una restricción de unicidad para el identificador de origen y deduplicación persistente. El mismo evento reintentado no puede volver a crear una venta ni movimientos de inventario. Si el proveedor no ofrece identificadores suficientes, se define con él una estrategia; no se infiere que fecha/local/importe formen una clave segura.

Para eventos incompletos, tardíos o fuera de orden se conserva origen, hora de evento cuando exista, hora de recepción y estado/error de procesamiento. Revisiones y correcciones se vinculan a la venta/evento previo conforme al contrato POS. La política de prioridad temporal, secuencias y resolución de conflictos requiere información del proveedor y del negocio.

Un registro recibido que no pueda asociarse a local, producto o composición no se descarta silenciosamente: permanece rechazado o pendiente con causa rastreable. La conciliación compara los datos recibidos con reportes o totales del POS, señala diferencias y permite revisión. Frecuencia, umbrales y responsables quedan pendientes.

### 7.4 Ventas, Menú/Recetas e Inventario

- **Ventas** registra ventas normalizadas, líneas, origen y cambios de estado.
- **Menú/Recetas** proporciona la composición aprobada aplicable al producto vendido.
- **Inventario** calcula y registra movimientos de existencias conforme a las reglas operativas.
- **El caso de uso de aplicación** coordina las operaciones mediante interfaces explícitas; no accede a repositorios de otros dominios.

El sistema debe conservar para cada venta la composición y las cantidades de consumo aplicadas. Puede utilizar un snapshot del consumo o una composición versionada e inmutable más el detalle efectivo; la forma de almacenamiento se decide al diseñar los modelos. El requisito es que un cambio futuro de receta no altere la explicación histórica de una venta ya procesada.

Brasaland debe definir recetas, ingredientes, consumibles, unidades, conversiones, cantidades, rendimientos, mermas, variantes y vigencias. No se inventan en esta propuesta.

### 7.5 Fallos, transacciones y compensaciones

El POS es externo y no participa en la transacción local de Brasaland. La transacción del backend debe evitar estados parciales dentro de su propia persistencia. La bandeja durable protege la recepción y permite recuperar el procesamiento; idempotencia protege frente a reenvíos; conciliación ayuda a detectar divergencias externas.

Cancelaciones, correcciones y devoluciones deben conservar una relación trazable con la venta original. Se recomienda aplicar movimientos compensatorios cuando las reglas indiquen que corresponden, sin borrar silenciosamente historia. Brasaland debe definir si una cancelación revirtió la preparación, si una devolución física vuelve a existencias y cómo cambia el consumo ante correcciones. Una devolución de dinero no implica automáticamente reponer producto.

### 7.6 Evolución cuando haya requisitos

**Inicial:** bandeja durable, idempotencia persistente, transacciones locales, trazabilidad, proceso recuperable, estados operativos y revisión de excepciones.

**Posteriormente, solo si se justifica:** broker externo si volumen/aislamiento de procesamiento lo requiere; outbox si se publican notificaciones de dominio fuera de la misma transacción; almacenamiento analítico separado si reportes afectan cargas operativas; mecanismos distribuidos si aparecen límites transaccionales o de despliegue reales.

## 8. Comunicación Next.js–FastAPI

Next.js y FastAPI son sistemas separados. El frontend presenta la experiencia, recoge datos y comunica resultados; FastAPI autentica/autorizada solicitudes, valida reglas de negocio y gestiona persistencia.

**Consolidada:** Next.js actúa como intermediario en flujos protegidos. El navegador se comunica con Next.js; el servidor Next.js llama a FastAPI. Esto permite mantener tokens fuera del JavaScript del navegador.

**Recomendada provisionalmente:**

- Server Components para consultas de servidor necesarias al renderizar una vista.
- Route Handlers cuando el navegador necesite un endpoint HTTP de Next.js para una operación interactiva.
- Server Actions para mutaciones ligadas a formularios si resultan convenientes; no son obligatorias y también deben validar y autorizar.
- Un cliente de acceso a datos del lado servidor centraliza URL base, credenciales, tratamiento de estados HTTP y errores; no se crea un proxy genérico hacia destinos arbitrarios.

`fetch` envía JSON según esquemas HTTP acordados; el cliente verifica la respuesta antes de interpretarla y distingue error HTTP de fallo de conexión/timeout. Los tipos de TypeScript no reemplazan validación en tiempo de ejecución.

### 8.1 Entornos y CORS

La URL de FastAPI se configura por entorno. Variables privadas y secretos permanecen del lado servidor; en Next.js, variables con prefijo `NEXT_PUBLIC_` se exponen al navegador y no deben contener tokens, claves o credenciales.

Desarrollo y producción usan configuración y secretos separados. La URL pública concreta, URL interna entre deployments y gestión de secretos dependen del entorno elegido.

Con llamadas servidor Next.js → FastAPI no aplica el control CORS del navegador. Si una aplicación realiza peticiones directamente desde el navegador, FastAPI debe permitir solo orígenes aprobados, métodos y cabeceras requeridos. Con cookies y credenciales, no se permite `*`; CORS no sustituye autenticación, autorización ni protección CSRF.

## 9. Identidad, autenticación y autorización

Se separan tres tipos de principal:

| Principal   | Uso                                                                 | Protección requerida                                                                                                |
| ----------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Empleado    | Operación interna, personas, compras, locales, reportes.            | Identidad privada y autorización por acción y ámbito definidos por Brasaland.                                       |
| Cliente     | Datos propios, pedidos, historial y fidelización si se implementan. | Acceso a recursos propios; FastAPI valida asociación en cada operación.                                             |
| Sistema POS | Ingreso/consulta técnica de ventas.                                 | Identidad de máquina independiente, credencial de mínimo privilegio y alcance limitado al sistema/local autorizado. |

**Consolidada:** autenticación y autorización son controles distintos. FastAPI valida identidad y decide acceso al recurso; no confía únicamente en el frontend ni en un identificador de local enviado por el cliente.

**Recomendada provisionalmente:** evaluar proveedor de identidad externo antes de implementar credenciales propias. No se elige proveedor. Next.js mantiene sesión del lado servidor y cookie `HttpOnly`, `Secure` y `SameSite` apropiada; el token de acceso viaja de Next.js a FastAPI desde servidor. FastAPI valida emisor, audiencia, firma/validez y vigencia según el proveedor, y aplica autorización. El detalle de expiración, renovación, revocación y almacenamiento compartido de sesión depende del proveedor y despliegue.

Empleados y clientes pueden requerir políticas o clientes de identidad diferenciados aunque compartan proveedor. La credencial de POS nunca es la credencial de una persona. Cada integración se limita a su ámbito y capacidades; las credenciales se guardan como secretos, se rotan y pueden revocarse.

**Pendiente de Brasaland:** proveedor/sistema corporativo disponible, población de usuarios, recuperación de cuenta, MFA, reglas de sesión, ámbitos restaurante/país/corporativo, acciones permitidas y auditoría requerida. No se inventan roles a partir de títulos de cargos.

## 10. FastAPI: convenciones y decisiones propias

La documentación oficial de FastAPI confirma los siguientes mecanismos:

- **`APIRouter` e inclusión de routers:** permiten dividir operaciones en módulos y componerlos desde la aplicación principal. Brasaland propone agruparlos por dominio; FastAPI no exige ese criterio ni nombres de carpetas.
- **Sistema de dependencias (`Depends`):** permite declarar y suministrar recursos o servicios requeridos por las operaciones de ruta. La composición de dependencias compartidas y específicas de dominio es una decisión del proyecto.
- **Modelos Pydantic:** se utilizan para cuerpos de petición; los modelos de respuesta/`response_model` permiten declarar, validar y documentar la representación de salida. Separar estos schemas de dominio y persistencia es un criterio arquitectónico de Brasaland.
- **Configuración y variables de entorno:** FastAPI documenta el manejo de settings de aplicación desde el entorno, incluido el uso de Pydantic Settings. Qué variables se requieren depende de persistencia, identidad, POS y despliegue elegidos.

FastAPI proporciona el mecanismo técnico, no prescribe arquitectura por capas, repositorios, unidad de trabajo, límites de dominio ni transacciones. Esas decisiones son propias de esta propuesta.

## 11. Riesgos y mitigaciones

| Riesgo concreto                                  | Consecuencia posible                                                             | Mitigación propuesta                                                                                                         |
| ------------------------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Contrato POS filtrado al dominio                 | Cambio de proveedor propaga modificaciones por Ventas, Inventario y API.         | Adaptador y mapper por POS; modelo interno normalizado; pruebas de contrato por integración.                                 |
| Reenvío o procesamiento concurrente duplicado    | Venta y consumo aparecen dos veces.                                              | Identidad persistente de origen, restricción única, idempotencia y protección de concurrencia en procesamiento.              |
| Venta persistida sin inventario actualizado      | Saldos e informes divergen.                                                      | Bandeja durable, transacción local conjunta cuando sea posible, estados explícitos, reintentos y conciliación.               |
| Receta modificada reinterpreta ventas históricas | El consumo histórico cambia sin que haya cambiado la venta.                      | Snapshot/versionado de composición y conservación de cantidades realmente aplicadas.                                         |
| Reglas de unidades incompletas                   | Consumo o saldos incorrectos.                                                    | Validación de compatibilidad; no procesar automáticamente componentes no mapeados; reglas aprobadas por Operaciones.         |
| Credencial POS con acceso amplio                 | Sistema externo accede a datos de otros locales/dominos.                         | Identidad de integración independiente, mínimo privilegio y autorización por fuente/ámbito.                                  |
| Acceso entre usuarios o ámbitos                  | Empleado/cliente consulta datos ajenos o de otro país/local.                     | Autorización en FastAPI para cada recurso, matriz aprobada y pruebas negativas entre ámbitos.                                |
| Secretos expuestos desde Next.js                 | Toma de cuenta o acceso a API.                                                   | Variables privadas del servidor, cookies protegidas, secretos fuera de repositorio y logs saneados.                          |
| Contrato Next.js/FastAPI divergente              | Errores de interfaz o solicitudes incompatibles.                                 | OpenAPI, tipos alineados, validación backend y pruebas de contrato.                                                          |
| Reintento de operación no idempotente            | Duplicidad ante timeout, en especial en integración externa.                     | Idempotencia persistente por origen y respuesta/reconciliación según contrato POS.                                           |
| CORS amplio o incorrecto                         | Exposición de respuestas a orígenes no autorizados en solicitudes del navegador. | Allowlist explícita; configuración solo si hay acceso browser-to-API; CORS no sustituye autorización.                        |
| Datos personales o retención no definidos        | Exposición o conservación excesiva de datos laborales/clientes.                  | Minimización, ámbito, retención, auditoría y revisión legal antes de operar datos reales.                                    |
| Conversión de moneda o fecha inconsistente       | Indicadores financieros comparables de forma incorrecta entre mercados.          | Conservar significado de moneda/tiempo; definir tipo de cambio, precisión, zona horaria y periodos con Finanzas/Operaciones. |
| Persistencia central no recuperable              | Pérdida de ventas o eventos pendientes tras fallo.                               | Respaldos, restauración probada, objetivos de recuperación y monitorización por definir antes de producción.                 |

Los riesgos prioritarios antes de procesar datos reales son autorización por ámbito, credenciales de POS, idempotencia, consistencia Venta–Inventario, privacidad y recuperación de persistencia.

## 12. Alcance y evolución

No se aprueba en este documento el alcance funcional de la primera versión. Como opción a evaluar, una entrega vertical podría iniciar con locales, catálogo/composición mínima necesaria, un POS piloto, Ventas, Inventario y consultas operativas básicas, incluyendo entradas/ajustes indispensables para que existencias tengan sentido. La propuesta personal de Compras no basta para decidir que Compras sea el primer dominio.

Clientes/pedidos/fidelización, Personas, Formación, analítica avanzada, múltiples POS y automatización inteligente pueden incorporarse por etapas, dependiendo de prioridad, datos y contratos. Los modelos, endpoints y procesos se implementan conforme se validen necesidades; no se deben crear módulos vacíos.

## 13. Decisiones pendientes y dependencias

| Pendiente                               | Por qué afecta al diseño                                                           | Información necesaria / momento                                                                                           |
| --------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| POS concretos y contratos               | Determina adaptadores, identificadores, autenticación y garantías de entrega.      | Fabricantes/versiones, documentación, IDs, estados, límites, entorno de prueba. Antes del piloto.                         |
| ACK de recepción POS                    | Determina si puede confirmarse recepción durable antes del procesamiento completo. | Semántica requerida por cada POS. Antes de cerrar adaptador.                                                              |
| Recetas y composición                   | Determina el cálculo de productos, ingredientes y consumibles.                     | Catálogo, versiones, componentes y responsables de cambios. Antes de activar deducción automática.                        |
| Unidades y conversiones                 | Determina cantidades coherentes entre compra, stock y preparación.                 | Unidades base, conversión, precisión, rendimiento y merma. Antes de implementar movimientos por venta.                    |
| Cancelaciones/devoluciones/correcciones | Determina compensaciones y consumo histórico.                                      | Estados POS y política operativa/financiera. Antes de tratar esos eventos.                                                |
| Latencia y disponibilidad               | Determina cuánto puede durar el desfase y objetivos de operación.                  | SLA/objetivos de usuarios y restaurantes. Antes de fijar operación productiva.                                            |
| Persistencia y despliegue               | Determina tecnología, sesiones, backups, migraciones y worker recuperable.         | Volumen, hosting, operación, RPO/RTO, residencia, presupuesto y capacidad del equipo. Antes de implementación productiva. |
| Identidad y permisos                    | Determina sesiones, tokens, MFA y controles de acceso.                             | Proveedor existente, usuarios, matriz de acciones y ámbitos. Antes de exponer flujos protegidos.                          |
| Privacidad y retención                  | Afecta modelos, logs, acceso, conservación y eliminación.                          | Categorías de datos, finalidades y requisitos legales en Colombia/Florida. Antes de datos reales.                         |
| Alcance inicial                         | Determina módulos, endpoints y orden de implementación.                            | Prioridad aprobada, usuarios y criterios de éxito. Antes de planificar la entrega.                                        |
| Moneda y zonas horarias                 | Afecta ventas, métricas y periodos de informes.                                    | Moneda original, conversión, fechas efectivas, precisión y reglas de corte. Antes de métricas financieras comparables.    |

Las decisiones pendientes no impiden documentar la arquitectura. Sí condicionan contratos finales, modelos de producción e implementación de los flujos afectados.

## 14. Secuencia recomendada de trabajo

1. Confirmar alcance de primera versión, responsables y usuarios.
2. Seleccionar un POS piloto y relevar su contrato, identificadores, estados y mecanismo de recuperación.
3. Definir modelo operativo mínimo de locales, producto, composición, unidades, inventario y venta, incluido el tratamiento de correcciones.
4. Acordar identidad, ámbitos de autorización, privacidad, retención y entorno de despliegue.
5. Diseñar contrato OpenAPI del flujo piloto, persistencia, restricciones idempotentes, bandeja durable y transacción local.
6. Implementar adaptador piloto y casos de uso con pruebas de contrato, idempotencia, recuperación y conciliación.
7. Añadir otros dominios y proveedores POS conforme se aprueben sus reglas y capacidades.

## 15. Referencias

### Fuentes del proyecto

- [Contexto corporativo de Brasaland](../CONTEXT.es.md)
- [Briefing de empresa](../BRIEFING.md)
- [Propuesta personal sobre Brasaland](../CONTEXT-Brasaland-briefing.es.md)
- [Briefing funcional de People & Talent](../BRIEFING-people%26talent.es.md)
- [Guía de servicios del monorepo](../services/README.es.md)
- [Modelos/utilidades del ejercicio Brasaland](../packages/brasaland-utils/README.md)
- [Guía de documentación transversal](./README.es.md)

### Documentación oficial de FastAPI consultada

- [Bigger Applications – Multiple Files](https://fastapi.tiangolo.com/tutorial/bigger-applications/)
- [Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)
- [Request Body](https://fastapi.tiangolo.com/tutorial/body/)
- [Response Model](https://fastapi.tiangolo.com/tutorial/response-model/)
- [Settings and Environment Variables](https://fastapi.tiangolo.com/advanced/settings/)

La revisión de las páginas oficiales se contrastó con sus fuentes Markdown en el repositorio oficial de FastAPI en GitHub. Las referencias confirman mecanismos del framework; las decisiones de organización por dominio y límites de persistencia son propias de la propuesta de Brasaland.
