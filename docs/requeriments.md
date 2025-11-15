# Take-Home Challenge — **Sistema de pedidos y catálogo para una tienda multicanal**

---

## 1) Resumen del reto

Construir una aplicación de **gestión de catálogo y pedidos** para una tienda multicanal. El sistema debe permitir:

* Gestión de productos (CRUD).
* Búsqueda y consulta de catálogo vía REST y GraphQL.
* Creación y procesamiento asíncrono de pedidos (checkout).
* Autenticación de usuarios (registro/login).
* Envío de eventos de pedido a otros servicios mediante cola de mensajería.
* Caché para respuestas de catálogo frecuentes.
* Observabilidad: logs, métricas y trazas.
* Despliegue en AWS con descubrimiento de servicios y API Gateway.

El candidato deberá implementar microservicios mínimos (Catalog, Orders, Auth, Gateway) usando **Node.js + Express + TypeScript**, y demostrar integración entre componentes.

---

## 2) Entregables obligatorios

* Código fuente de cada microservicio (TypeScript), con README por servicio explicando cómo ejecutarlo localmente.
* Scripts para levantar localmente (docker-compose o Makefile).
* Archivo `docker-compose.yml` y/o infraestructura básica para despliegue en AWS (CloudFormation / CDK / Terraform — se acepta ejemplo mínimo).
* Diagrama arquitectónico (imagen o ASCII) y explicación.
* Tests básicos (unitarios/integración) y Postman collection / curl examples para probar endpoints.
* Archivo con los criterios de aceptación marcados como PASSED/FAILED.

---

## 3) Microservicios mínimos (sugeridos)

1. **API Gateway** (puede ser un servicio simple que rote tráfico)

   * Expone endpoints públicos, rutea a REST/GraphQL, maneja autenticación (JWT) y actúa como punto único de entrada.

2. **Auth Service**

   * Registro/login, emisión y verificación de JWT, endpoints para refresh token, almacenamiento de usuarios en SQL.

3. **Catalog Service**

   * CRUD de productos, búsquedas, endpoints REST y un esquema GraphQL para consultas complejas.
   * Almacena datos principales en **NoSQL** (ej. MongoDB) y copia parcial / vistas en SQL si aplica.

4. **Orders Service**

   * Crea pedidos, valida stock (puede simular stock), publica eventos a la **cola de mensajería** para procesamiento asíncrono (p. ej. envío, facturación).
   * Persiste pedidos en **SQL** (ej. PostgreSQL) para transaccionalidad.

5. **(Opcional) Worker / Fulfillment Service**

   * Suscrito a la cola; procesa pedidos (ej. marcar como enviado), escribe logs y métricas.

---

## 4) Requisitos técnicos y cómo usar cada tecnología (y justificación)

### Node.js + Express + TypeScript

* **Cómo usar:** Base para todos los microservicios. TypeScript obligado para tipado y calidad.
* **Justificación:** Ecosistema maduro para servicios HTTP; TypeScript mejora mantenibilidad y reduce errores en backend JS.

### API Gateway

* **Cómo usar:** Servicio frontal que autentica requests, enruta a microservicios y ofrece throttling básico (simulado).
* **Justificación:** Punto único de entrada, posibilita versionado, autorización centralizada y límites por cliente.

### Cola de mensajería (ej. RabbitMQ, AWS SQS)

* **Cómo usar:** Orders publica eventos `order.created`; worker los consume para procesamiento asíncrono (envío, notificaciones).
* **Justificación:** Desacopla procesamiento largo/rupturas; permite retry, resiliencia y eventual consistency entre servicios.

### API REST

* **Cómo usar:** Endpoints para CRUD de productos, creación de pedidos, login, etc.
* **Justificación:** Simplicidad y compatibilidad con clientes, ideal para operaciones CRUD simples.

### GraphQL

* **Cómo usar:** Exponer consultas complejas del catálogo (filtrado, paginación, campos anidados).
* **Justificación:** Permite que clientes pidan solo los campos necesarios y combinaciones de datos (e.g., producto + reviews) con una sola petición.

### Base de datos SQL (ej. PostgreSQL)

* **Cómo usar:** Persistir pedidos, transacciones y datos relacionales (users, orders).
* **Justificación:** Garantiza consistencia y soporte a transacciones (ACID) para operaciones críticas como el cobro y la creación de pedidos.

### Base de datos NoSQL (ej. MongoDB)

* **Cómo usar:** Almacenar catálogo de productos y datos que requieren escalabilidad horizontal o esquemas flexibles.
* **Justificación:** Modelos de producto con atributos flexibles, lecturas rápidas y escalado simple.

### Microservicios

* **Cómo usar:** Cada dominio (auth, catalog, orders) en su propio servicio con API y base de datos independiente.
* **Justificación:** Independencia de despliegue, escalado por carga y claridad en responsabilidades.

### Capa de caché (ej. Redis)

* **Cómo usar:** Cachear consultas frecuentes de catálogo y respuestas GraphQL comunes; invalidar al actualizar productos.
* **Justificación:** Reduce latencia y carga en DB para datos de lectura pesada.

### Sistema de logs

* **Cómo usar:** Logs estructurados (JSON) con request id/tracing; centralización (puede simularse con archivos o stdout).
* **Justificación:** Debugging, auditoría y trazabilidad de errores en producción.

### Autenticación (JWT + refresh tokens)

* **Cómo usar:** Auth service emite JWT; Gateway valida y pasa usuario a microservicios.
* **Justificación:** Seguridad, separación de responsabilidades y escalabilidad.

### Monitoreo y métricas (Prometheus / OpenTelemetry)

* **Cómo usar:** Exportar métricas básicas (latencia, error rate, throughput) y traces distribuidos.
* **Justificación:** Observabilidad para detectar problemas en tiempo real y analizar rendimiento.

### Service Discovery

* **Cómo usar:** Registro simple (consul/etcd) o implementación de descubrimiento via entorno (docker-compose / AWS Cloud Map). Los servicios usan discovery para localizar dependencias.
* **Justificación:** En microservicios dinámicos, necesario para encontrar instancias y balancear sin IPs fijas.

### Despliegue en AWS

* **Cómo usar:** Sugerir servicios a usar (ver sección de AWS). Debe incluir un plan de despliegue y recursos mínimos (ECS/EKS/EC2, RDS, ElastiCache, SQS).
* **Justificación:** Entorno real de producción; demuestra habilidades en infraestructura y despliegue.

---

## 5) Requisitos funcionales concretos (ejemplos de endpoints y behaviors)

### Auth Service (REST)

* `POST /auth/register` `{email, password, name}` → 201 + user id
* `POST /auth/login` `{email, password}` → `{ accessToken, refreshToken }`
* `POST /auth/refresh` `{refreshToken}` → new accessToken

### Catalog Service (REST + GraphQL)

* REST:

  * `GET /products` (paginado, filtros)
  * `GET /products/:id`
  * `POST /products` (auth required)
  * `PUT /products/:id` (auth)
* GraphQL:

  * Query `products(filter, page, fields)` y `product(id)`

### Orders Service (REST)

* `POST /orders` `{userId, items: [{productId, qty}], paymentInfo}` → crea pedido en estado `pending`, publica `order.created` en la cola.
* `GET /orders/:id` → devuelve estado (`pending`, `processing`, `completed`, `failed`)
* Worker consume `order.created`, simula validaciones (stock), marca `completed` y publica `order.completed`.

---

## 6) Criterios de aceptación verificables

Marca cada ítem PASADO/FALLIDO.

* [ ] **Auth:** Registro y login funcionan; JWT válido y rechazado si manipulado.
* [ ] **Gateway:** Ruteo básico, validación JWT antes de pasar request a servicios.
* [ ] **Catalog REST:** CRUD de productos con persistencia en NoSQL; pruebas de creación/lectura/actualización/eliminación.
* [ ] **Catalog GraphQL:** Consultas con paginación y filtrado; respuestas consistentes con REST.
* [ ] **Orders:** Crear pedido que se persiste en SQL y publica evento en la cola.
* [ ] **Worker:** Consume eventos y actualiza estado del pedido.
* [ ] **Caché:** Consultas de `GET /products` se benefician de Redis; invalidación al actualizar producto funciona.
* [ ] **Logs:** Logs estructurados con request id y nivel (info/error).
* [ ] **Métricas:** Exportación mínima de métricas (requests total, latency histogram).
* [ ] **Service Discovery:** Los servicios pueden descubrir al menos otra instancia (o simulación con docker-compose).
* [ ] **Despliegue AWS:** Archivo/instrucciones para desplegar al menos en un servicio gestionado (ECS/EKS/RDS), o una guía clara de pasos si no se despliega completamente.
* [ ] **Tests:** Test unitarios para lógica crítica y 2 tests de integración que validen flujo `create order -> worker -> order completed`.

---

## 7) Rubrica de evaluación (ejemplo)

* **Correctitud funcional (40%)** — endpoints, persistencia, cola, cache funcionan.
* **Calidad del código (20%)** — TypeScript types, estructura de proyecto, separación de responsabilidades.
* **Arquitectura & explicaciones (15%)** — diagrama, justificaciones y decisiones de diseño.
* **Observabilidad y despliegue (15%)** — logs estructurados, métricas, documentación de despliegue AWS.
* **Tests y documentación (10%)** — tests automatizados y README claro.

---

## 8) Sugerencia de arquitectura (descripción)

* Cliente → **API Gateway (Express)** (autenticación JWT)

  * Rutea `/graphql` a **Catalog** (GraphQL server)
  * Rutea `/api/*` a **Catalog/Orders/Auth** según path
* **Catalog Service** ↔ **MongoDB**
* **Orders Service** ↔ **Postgres**
* **Orders Service** → publica `order.created` en **RabbitMQ / SQS**
* **Worker** consume colas → actualiza Orders DB
* **Redis** como cache entre Gateway/Catalog
* Logs enviados a stdout (simular ELK) y métricas exportadas (Prometheus/OpenTelemetry)
* Service Discovery (simulado por docker-compose env vars o Cloud Map en AWS)
  (Diagrama: Gateway → {Catalog, Orders, Auth}; Orders ↔ Queue ↔ Worker; DBs separados; Redis cache; Observability compon.)

---

## 9) Recomendaciones de servicios AWS (para despliegue sugerido)

* **ECS Fargate** o **EKS** para microservicios.
* **API Gateway (AWS)** opcional; también se puede usar un ALB.
* **RDS (Postgres)** para SQL.
* **DocumentDB / MongoDB Atlas** o EC2/Mongo para NoSQL.
* **ElastiCache (Redis)** para caché.
* **SQS** o **SNS** para mensajería (SQS es suficiente).
* **CloudWatch** para logs y métricas (o Prometheus + Grafana en EKS).
* **AWS Cloud Map** para service discovery si usas ECS/EKS.
* **IAM** para control de acceso y roles.

---

## 10) Funcionalidades opcionales para hacer el reto más realista

* **Sistema de pagos simulado** (mock gateway) con webhooks.
* **Role-based access control** (admin vs user).
* **Snapshots y backups** en la base de datos.
* **CD pipeline** (GitHub Actions) que build, test y despliegue a un entorno staging.
* **Feature flags** para despliegue progresivo.
* **Rate limiting** y circuit breaker en Gateway.
* **Canary / Blue-Green deployment** demo en infra.

---

## 11) Pistas para el candidato (mixto técnico / buenas prácticas)

* Usa **OpenTelemetry** para traza distribuida con request id propagado.
* Mantén un contrato claro entre servicios (documenta events en la cola).
* Emplea migraciones para Postgres (ej. Knex, TypeORM).
* Asegura que la caché se invalide en cambios de producto (pub/sub o cache-key strategy).
* Evita compartir la misma base de datos entre microservicios.

---

## 12) Cómo debería entregarlo el candidato

* Repo Git (o monorepo) con carpetas por servicio.
* README raíz con:

  * Resumen del sistema.
  * How-to run (local con docker-compose).
  * Endpoints y ejemplos (curl/Postman).
  * Instrucciones de despliegue en AWS (scripts o pasos).
* Tests ejecutables con `npm test` / `yarn test`.
