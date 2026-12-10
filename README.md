# Backend - Tambo360

Backend principal de la aplicación Tambo360.
Encargado de la lógica de negocio, persistencia de datos y exposición de la API.

## 🛠️ Tecnologías

* Node.js
* Express
* TypeScript
* Prisma ORM (PostgreSQL)
* Zod (validaciones)
* Vitest (tests)
* Swagger (documentación de la API)
* Docker

---

## ⚙️ Requisitos

* Docker instalado
* (Opcional) Node.js si querés correrlo sin contenedor

---

## 📦 Variables de entorno

Este proyecto utiliza variables de entorno. Crear un archivo `.env` en la raíz del proyecto (al lado del `package.json`) con estas variables:

| Variable | Obligatoria | Para qué sirve |
|---|---|---|
| `DATABASE_URL` | Sí | Conexión a PostgreSQL. Ej: `postgresql://postgres:1234@localhost:5432/tambo360` |
| `JWT_SECRET` | Sí | Clave para firmar los tokens de sesión |
| `FRONTEND_URL` | Sí | URL del frontend. Se usa para armar los links de los mails (verificación, invitaciones, recuperar contraseña) |
| `CORS_ORIGIN` | No | Orígenes permitidos para CORS, separados por coma. Si no se define, se permite cualquiera |
| `PORT` | No | Puerto del servidor. Por defecto `3000` |
| `NODE_ENV` | No | `development` o `production`. En producción la cookie de sesión se marca como segura |
| `BACKEND_URL` | No | URL pública del backend, para el Swagger. Por defecto `http://localhost:3000` |
| `ENABLE_CRONS` | No | `true` para activar las tareas automáticas (cierre de lotes, precio de mercado, IA). En local conviene dejarlo apagado |
| `PYTHON_IA_URL` | No | URL del servicio de IA en Python. Solo hace falta con los crons activos |
| `SEED_EMAIL` / `SEED_PASSWORD` | No | Usuario que crea `npm run seed:prueba`. Por defecto `usuario.prueba@tambo360.test` / `Prueba123!` |

---

## 🚀 Levantar el proyecto con Docker

### 1. Base de datos

El `docker-compose.yml` levanta PostgreSQL (contenedor `tambo-db`, puerto 5432, base `tambo360`):

```bash
docker compose up -d db
```

### 2. Build de la imagen

```bash
docker build -t tambo360-back:v1 .
```

### 3. Ejecutar el contenedor

```bash
docker run --name tambo360-back -p 8080:3000 --env-file .env tambo360-back:v1
```

👉 La API quedará disponible en:
http://localhost:8080

> Ojo: dentro del contenedor, `localhost` es el propio contenedor. Si la base corre en otro contenedor, en el `DATABASE_URL` hay que usar `host.docker.internal` (o `db` si se levanta con compose) en lugar de `localhost`.

También se puede levantar todo junto (base y backend) con `docker compose up -d`, después de hacer el build. En ese caso el compose ya configura `DATABASE_URL` y `JWT_SECRET`.

---

## 🧪 Desarrollo (sin Docker)

Con la base de datos levantada (ver paso 1 de arriba):

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

La API queda en http://localhost:3000/api

### Datos de prueba

```bash
npm run seed          # carga los productos del sistema
npm run seed:prueba   # crea un usuario de prueba con organización, establecimiento, lotes y costos
npm run seed:individual  # agrega al usuario de prueba un tambo con seguimiento individual
```

El usuario de prueba es `usuario.prueba@tambo360.test` / `Prueba123!` (o el que definas en `SEED_EMAIL` / `SEED_PASSWORD`).

### Tests

```bash
npm test
```

---

## 📖 Documentación

* **Swagger** (todos los endpoints, con pruebas en vivo): http://localhost:3000/api-docs
* **Wiki** (base de datos, enums y reglas de negocio): https://github.com/tambo360/tambo360-backend/wiki
* **`readme_docs/`**: un README por módulo
* **`DB.md`**: modelo de datos completo (tablas, campos, relaciones y restricciones)

---

## 📁 Estructura básica

```
prisma/          schema y migraciones
src/
 ├── config/
 ├── controllers/
 ├── cron/        tareas automáticas
 ├── docs/        documentación Swagger
 ├── lib/         cliente de Prisma y seeds
 ├── middleware/
 ├── module/      módulo de IA
 ├── routes/
 ├── schemas/     validaciones con Zod
 ├── services/
 ├── types/
 └── utils/
tests/
```

---

## ⚠️ Notas

* No subir el archivo `.env`
* Mantener consistencia en el uso de Prisma para acceso a datos
* Toda la lógica de negocio debe ir en services (no en controllers)

---

## 🧠 Consideraciones

Este backend está pensado para escalar, pero se prioriza simplicidad y claridad en esta etapa.
Evitar sobreingeniería innecesaria.

---