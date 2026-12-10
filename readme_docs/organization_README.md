# Documentación de Endpoints - Organización

## Descripción
Esta API permite gestionar organizaciones dentro del sistema. Requiere autenticación para todos los endpoints.

## Autenticación
Todos los endpoints requieren un token de autenticación válido. El token JWT viaja en la cookie `token`, que el back setea al iniciar sesión. No se usa el header `Authorization`.

## Headers Requeridos

| Header | Tipo | Descripción |
|--------|------|-------------|
| `x-organizacion-id` | string (UUID) | ID de la organización | (requerido para `/organizacion/invitacion`)

---

## Endpoints

### 1. Crear Organización / Crear establecimiento 
La organizacion y el establecimiento se crean como uno solo con este endpoint.

**Método:** `POST`  
**Ruta:** `/organizacion`  
**Middleware:** `authenticate`

#### Request Body

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `nombre` | string | Sí | Nombre de la organización |

#### Ejemplo de Request

```json
{
  "nombre": "Mi Cooperativa"
}
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Organización/Establecimiento creada correctamente",
  "data": {
    "idEstablecimiento": "uuid",
    "nombre": "Establecimiento La Esperanza",
    "idOrganizacion": "uuid",
    "localidad": null,
    "provincia": null,
    "cuestionarioCompletado": false,
    "fechaCreacion": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Datos inválidos |
| 401 | Usuario no autenticado |
| 409 | Este usuario ya cuenta con una organización creada |

---

### 2. Obtener Organizaciones del Usuario

**Método:** `GET`  
**Ruta:** `/organizacion`  
**Middleware:** `authenticate`

#### Request
No requiere body. El `userId` se obtiene del token de autenticación.

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Organizaciones obtenidas correctamente",
  "data": [
    {
      "id": "uuid",
      "nombre": "Organización 1",
      "rol": "duenio"
    },
    {
      "id": "uuid",
      "nombre": "Organización 2",
      "rol": "cooperativa"
    }
  ]
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 401 | Usuario no autenticado |

---

### 3. Obtener Organización por ID

**Método:** `GET`  
**Ruta:** `/organizacion/:id`  
**Middleware:** `authenticate`

#### Parámetros de Ruta

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | string (UUID) | ID de la organización |

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Organización obtenida correctamente",
  "data": {
    "id": "uuid",
    "nombre": "Mi Organización",
    "rol": "duenio",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 401 | Usuario no autenticado |
| 404 | Organización no encontrada |

---

### 4. Enviar Invitación a Organización

**Método:** `POST`  
**Ruta:** `/organizacion/invitacion`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`

#### Headers

| Header | Tipo | Descripción |
|--------|------|-------------|
| `x-organizacion-id` | string (UUID) | ID de la organización |

#### Request Body

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `correo` | string | Sí | Email de la persona invitada |

#### Ejemplo de Request

```json
{
  "correo": "usuario@dominio.com"
}
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Invitación enviada correctamente",
  "data": {
    "rol": "ORG_ADMIN",
    "expiraEn": "2024-01-08T00:00:00.000Z",
    "invitador": {
      "nombre": "Nombre Invitador"
    },
    "organizacion": {
      "nombre": "Mi Cooperativa"
    }
  }
}
```

#### Permisos
Solo usuarios con rol `ORG_OWNER` pueden enviar invitaciones.

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Correo electrónico es requerido |
| 400 | Acceso a organización no válido |
| 403 | Permisos insufficientes para enviar invitación |

---

## Enums

### RolOrganizacion

| Valor | Descripción |
|-------|-------------|
| `ORG_OWNER` | Owner/Propietario de la organización |
| `ORG_ADMIN` | Administrador de la organización |
| `MEMBER` | Miembro regular |

---

## Notas

- Todos los endpoints requieren autenticación mediante JWT
- El `userId` se extrae automáticamente del token de autenticación
- Un usuario solo puede crear una organización; si ya tiene una, el back responde 409
- Las respuestas siguen el formato estándar `ApiResponse`