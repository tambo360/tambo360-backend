# Documentación de Endpoints - Costos Directos

## Descripción
Esta API permite gestionar los costos directos de un lote de producción (alimentación, sanidad, mano de obra, etc.). Requiere autenticación y acceso a un establecimiento válido.

No confundir con los costos generales (`/costos-generales`), que son del establecimiento y no de un lote.

## Autenticación y Autorización
- Todos los endpoints requieren token de autenticación (`authenticate`)
- Requieren contexto de organización (`orgContext`)
- Requieren acceso a la organización (`requireOrgAccess`)
- Requieren contexto de establecimiento (`estContext`)
- Requieren acceso al establecimiento (`establecimientoRequireOrgAccess`)
- Cada endpoint exige un rol de establecimiento (`requireRoles`), indicado en su sección

## Headers Requeridos

El token JWT viaja en la cookie `token`, que el back setea al iniciar sesión. No se usa el header `Authorization`.

| Header | Tipo | Descripción |
|--------|------|-------------|
| `x-organizacion-id` | string (UUID) | ID de la organización |
| `x-establecimiento-id` | string (UUID) | ID del establecimiento |

## Resumen de endpoints

| Método | Ruta | Descripción | Roles |
|--------|------|-------------|-------|
| POST | `/costos` | Registrar un costo directo en un lote | `OWNER`, `ADMIN`, `EMPLOYEE` |
| GET | `/costos/lote/:loteId` | Listar los costos directos de un lote | `OWNER`, `ADMIN`, `EMPLOYEE` |
| GET | `/costos/:id` | Obtener un costo directo por ID | `OWNER`, `ADMIN`, `EMPLOYEE` |
| PATCH | `/costos/:id` | Actualizar un costo directo | `OWNER`, `ADMIN`, `EMPLOYEE` |
| DELETE | `/costos/:id` | Eliminar un costo directo | `OWNER`, `ADMIN` |

---

## Endpoints

### 1. Registrar Costo Directo

**Método:** `POST`  
**Ruta:** `/costos`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [OWNER, ADMIN, EMPLOYEE]})`

#### Request Body

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `loteId` | string (UUID) | Sí | ID del lote al que se carga el costo |
| `TipoCosto` | enum | Sí | Tipo de costo (ver Enums). Ojo: en este endpoint va con **T mayúscula**; en el PATCH es `tipoCosto` |
| `monto` | number | Sí | Mayor a 0 y hasta 999.999.999. Se redondea a 2 decimales |
| `observaciones` | string | No | Hasta 500 caracteres. No puede contener solo espacios |

> El lote tiene que pertenecer al establecimiento del header y estar abierto (`estado = false`). La moneda se guarda siempre como `ARS`.

#### Ejemplo de Request

```bash
POST /costos
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

```json
{
  "loteId": "550e8400-e29b-41d4-a716-446655440010",
  "TipoCosto": "SANIDAD",
  "monto": 1200.50,
  "observaciones": "Vacuna aplicada al rodeo"
}
```

#### Response (201 - Creado)

```json
{
  "statusCode": 201,
  "message": "Costo registrado correctamente",
  "data": {
    "idCostoDirecto": "550e8400-e29b-41d4-a716-446655440030",
    "monto": "1200.5",
    "observaciones": "Vacuna aplicada al rodeo",
    "fechaCreacion": "2026-12-03T15:00:00.000Z",
    "idLote": "550e8400-e29b-41d4-a716-446655440010",
    "moneda": "ARS",
    "tipoCosto": "SANIDAD"
  },
  "success": true
}
```

> `monto` es un decimal y viene como **string** en la respuesta.

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Errores de validación (por ejemplo, "El monto debe ser mayor a cero") |
| 400 | No se pudo determinar el establecimiento |
| 401 | Usuario no autenticado |
| 403 | El lote no pertenece al establecimiento |
| 404 | Lote no encontrado |
| 409 | El lote está completo |

---

### 2. Listar Costos de un Lote

**Método:** `GET`  
**Ruta:** `/costos/lote/:loteId`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [OWNER, ADMIN, EMPLOYEE]})`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `loteId` | string (UUID) | Sí | ID del lote |

#### Ejemplo de Request

```bash
GET /costos/lote/550e8400-e29b-41d4-a716-446655440010
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

Los costos vienen ordenados del más nuevo al más viejo.

```json
{
  "statusCode": 200,
  "message": "Operación exitosa",
  "data": [
    {
      "idCostoDirecto": "550e8400-e29b-41d4-a716-446655440030",
      "tipoCosto": "SANIDAD",
      "monto": "1200.5",
      "observaciones": "Vacuna aplicada al rodeo",
      "fechaCreacion": "2026-12-03T15:00:00.000Z"
    }
  ],
  "success": true
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | loteId inválido |
| 400 | No se pudo determinar el establecimiento |
| 401 | Usuario no autenticado |
| 403 | No tiene permisos para ver los costos de este lote |
| 404 | Lote no encontrado |

---

### 3. Obtener Costo por ID

**Método:** `GET`  
**Ruta:** `/costos/:id`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [OWNER, ADMIN, EMPLOYEE]})`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `id` | string (UUID) | Sí | ID del costo directo |

#### Ejemplo de Request

```bash
GET /costos/550e8400-e29b-41d4-a716-446655440030
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "statusCode": 200,
  "message": "Operación exitosa",
  "data": {
    "idCostoDirecto": "550e8400-e29b-41d4-a716-446655440030",
    "tipoCosto": "SANIDAD",
    "monto": "1200.5",
    "observaciones": "Vacuna aplicada al rodeo",
    "fechaCreacion": "2026-12-03T15:00:00.000Z",
    "lote": {
      "idLote": "550e8400-e29b-41d4-a716-446655440010",
      "numeroLote": 12,
      "idEstablecimiento": "550e8400-e29b-41d4-a716-446655440001"
    }
  },
  "success": true
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | ID inválido |
| 400 | No se pudo determinar el establecimiento |
| 401 | Usuario no autenticado |
| 403 | No tiene permisos para ver este costo |
| 404 | Costo Directo no encontrado |

---

### 4. Actualizar Costo Directo

**Método:** `PATCH`  
**Ruta:** `/costos/:id`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [OWNER, ADMIN, EMPLOYEE]})`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `id` | string (UUID) | Sí | ID del costo directo |

#### Request Body

Se envían solo los campos a modificar.

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `tipoCosto` | enum | No | Tipo de costo (ver Enums). Acá va con **t minúscula** |
| `monto` | number | No | Mayor a 0 y hasta 999.999.999. Se redondea a 2 decimales |
| `observaciones` | string | No | Hasta 500 caracteres. No puede contener solo espacios |

> El lote del costo tiene que estar abierto (`estado = false`).

#### Ejemplo de Request

```json
{
  "monto": 1500
}
```

#### Response (200 - OK)

Devuelve el costo completo, con los mismos campos que en el POST.

```json
{
  "statusCode": 200,
  "message": "Costo actualizado correctamente",
  "data": {
    "idCostoDirecto": "550e8400-e29b-41d4-a716-446655440030",
    "monto": "1500",
    "observaciones": "Vacuna aplicada al rodeo",
    "fechaCreacion": "2026-12-03T15:00:00.000Z",
    "idLote": "550e8400-e29b-41d4-a716-446655440010",
    "moneda": "ARS",
    "tipoCosto": "SANIDAD"
  },
  "success": true
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Errores de validación |
| 401 | Usuario no autenticado |
| 403 | Rol no permitido |
| 404 | Costo no encontrado |
| 404 | Lote no encontrado |
| 409 | El lote está completo |

---

### 5. Eliminar Costo Directo

**Método:** `DELETE`  
**Ruta:** `/costos/:id`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [OWNER, ADMIN]})`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `id` | string (UUID) | Sí | ID del costo directo |

> El lote del costo tiene que estar abierto (`estado = false`). Un `EMPLOYEE` no puede eliminar costos.

#### Ejemplo de Request

```bash
DELETE /costos/550e8400-e29b-41d4-a716-446655440030
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "statusCode": 200,
  "message": "Costo eliminado correctamente",
  "data": null,
  "success": true
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | ID inválido |
| 401 | Usuario no autenticado |
| 403 | Rol no permitido |
| 404 | Costo no encontrado |
| 409 | El lote está completo |

---

## Enums

### TipoCosto

| Valor | Descripción |
|-------|-------------|
| `ALIMENTACION` | Alimentación |
| `SANIDAD` | Sanidad (vacunas, medicamentos, veterinario) |
| `MANO_OBRA` | Mano de obra |
| `ENERGIA` | Energía |
| `MANTENIMIENTO` | Mantenimiento |
| `LOGISTICA` | Logística |
| `OTRO` | Otro costo |

---

## Notas

- Los costos solo se pueden crear, editar o borrar mientras el lote está abierto; una vez completado el lote quedan fijos
- `monto` se guarda con 2 decimales y viene como string en las respuestas
- Las respuestas siguen el formato estándar `ApiResponse`