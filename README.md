# ChatGPT Challenge

Proyecto de microservicios con arquitectura distribuida que incluye autenticación, catálogo, órdenes y procesamiento asíncrono.

## 🏗️ Arquitectura

El proyecto está compuesto por los siguientes servicios:

- **Gateway**: API Gateway principal con GraphQL
- **Auth**: Servicio de autenticación y autorización
- **Catalog**: Servicio de catálogo de productos
- **Orders**: Servicio de gestión de órdenes
- **Worker**: Servicio de procesamiento asíncrono con RabbitMQ

## 🚀 Inicio Rápido

### Prerrequisitos

- Docker y Docker Compose
- Node.js (v16 o superior)

### Instalación

```bash
# 1. Levantar servicios con Docker
docker-compose up -d

# 2. Instalar dependencias
npm install

# 3. Generar cliente de Prisma
npm run prisma:generate

# 4. Sincronizar base de datos
npm run prisma:synchronize
```

## 📝 Scripts Disponibles

```bash
# Desarrollo (con hot reload)
npm run start:dev

# Producción (requiere build previo)
npm run build
npm run start:prod

# Iniciar todos los servicios
npm start

# Linting
npm run lint
npm run lint:fix
```

## 🛠️ Stack Tecnológico

- **Backend**: Node.js + TypeScript
- **API**: Express + Apollo Server (GraphQL)
- **Bases de datos**:
  - PostgreSQL (Auth - Prisma ORM)
  - MongoDB (Catalog)
  - MySQL (Orders - Prisma ORM)
- **Cache**: Redis
- **Mensajería**: RabbitMQ (amqplib)
- **Autenticación**: JWT
- **Desarrollo**: ts-node-dev, concurrently

## 📁 Estructura del Proyecto

```
yari-taft-challenge/
├── services/
│   ├── gateway/      # API Gateway con GraphQL
│   ├── auth/         # Autenticación (PostgreSQL)
│   ├── catalog/      # Catálogo (MongoDB)
│   ├── orders/       # Órdenes (MySQL)
│   └── worker/       # Procesamiento asíncrono
└── dist/             # Generado después del build
```

## 🐳 Servicios Docker

El proyecto utiliza Docker Compose para gestionar los siguientes servicios:

| Servicio   | Puerto      | Descripción                    |
| ---------- | ----------- | ------------------------------ |
| PostgreSQL | 5432        | Base de datos para Auth        |
| MongoDB    | 27017       | Base de datos para Catalog     |
| MySQL      | 3306        | Base de datos para Orders      |
| Redis      | 6379        | Cache y sesiones               |
| RabbitMQ   | 5672, 15672 | Message broker y UI de gestión |

### Acceso a servicios

- **RabbitMQ Management**: http://localhost:15672 (user: guest, pass: guest)
- **Redis**: `redis-cli -h localhost -p 6379`

## 🔐 Configuración

Crea un archivo `.env` en la raíz del proyecto:

```env
# Puertos de Servicios
AUTH_PORT=3001
CATALOG_PORT=3002
ORDERS_PORT=3003
GATEWAY_PORT=3000

# Seguridad
JWT_SECRET="dev-secret"

# Bases de Datos
POSTGRES_URL="postgresql://postgres:postgres@localhost:5432/authdb"
MONGO_URL="mongodb://root:example@localhost:27017/catalogdb?authSource=admin"
MYSQL_URL="mysql://root:example@localhost:3306/ordersdb"

# Servicios Externos
RABBITMQ_URL="amqp://localhost:5672"
REDIS_URL="redis://localhost:6379"
```

## 🔄 Flujo de Datos

1. Las peticiones llegan al **Gateway** (GraphQL)
2. El Gateway autentica con **Auth** (JWT)
3. Las operaciones se distribuyen a **Catalog** u **Orders**
4. Las operaciones asíncronas se envían a **RabbitMQ**
5. El **Worker** procesa las tareas en segundo plano
6. **Redis** cachea respuestas frecuentes

## 📄 Licencia

ISC
