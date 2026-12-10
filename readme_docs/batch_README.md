# Documentación de Endpoints - Lotes

## Descripción
Esta API permite gestionar lotes de producción dentro de un establecimiento. Requiere autenticación y acceso a un establecimiento válido.

## Autenticación y Autorización
- Todos los endpoints requieren token de autenticación (`authenticate`)
- Requieren contexto de organización (`orgContext`)
- Requieren acceso a la organización (`requireOrgAccess`)
- Requieren contexto de establecimiento (`estContext`)
- Requieren acceso al establecimiento (`establecimientoRequireOrgAccess`)

## Headers Requeridos

El token JWT viaja en la cookie `token`, que el back setea al iniciar sesión. No se usa el header `Authorization`.

| Header | Tipo | Descripción |
|--------|------|-------------|
| `x-organizacion-id` | string (UUID) | ID de la organización |
| `x-establecimiento-id` | string (UUID) | ID del establecimiento |

---

## Endpoints

### 1. Crear Lote

**Método:** `POST`  
**Ruta:** `/lote`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

El body del request acepta tres variantes según el tipo de seguimiento configurado en el establecimiento:

- `tipoSeguimiento: "RODEO"` para lotes asociados a un rodeo existente.
- `tipoSeguimiento: "RODEO_UNICO"` para lotes asociados a un rodeo único del establecimiento.
- `tipoSeguimiento: "INDIVIDUAL"` para lotes creados a partir de animales individuales.

#### Request Body

Campos comunes a ambas variantes:

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `tipoSeguimiento` | enum | Sí | `RODEO`, `RODEO_UNICO` o `INDIVIDUAL` |
| `idLote` | string (UUID) | Sí | ID único del lote |
| `tempTanque` | number | Condicional |
| `destino` | enum | Sí | `INDUSTRIA`, `COOPERATIVA`, `ELABORACION_PROPIA` o `VENTA_DIRECTA_MERCADO_LOCAL` |
| `idProducto` | string (UUID) | Sí | ID del producto a producir |
| `cantidad` | number | Sí | Cantidad de producción, debe ser mayor a 0 |
| `unidad` | enum | Sí | `kg` o `litros` |
| `fechaProduccion` | string | Sí | Fecha en formato `dd/mm/aaaa`, entre hoy y 7 días anteriores |
| `estado` | boolean | No | Estado del lote, si se omite queda en `false` |
| `cantBajadas` | integer | Sí | Cantidad de bajadas, entre 1 y 100 |

Campos adicionales si `tipoSeguimiento = RODEO` o `RODEO_UNICO`:

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `idRodeo` | string (UUID) | Sí | ID del rodeo existente que pertenece al establecimiento |

Campos adicionales si `tipoSeguimiento = INDIVIDUAL`:

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `animales` | array | Sí | Lista de animales participantes en la producción |
| `animales[].idAnimal` | string (UUID) | Sí | ID del animal |
| `animales[].litros` | number | Sí | Litros producidos por el animal, debe ser mayor a 0 |
| `animales[].destino` | enum | Sí | Destino de la producción: `TANQUE` o `DESCARTE` |

> El backend valida que el `tipoSeguimiento` enviado coincida con la configuración del establecimiento. Además, en modo `RODEO` el rodeo debe pertenecer al establecimiento y, en modo `INDIVIDUAL`, la suma de `litros` debe coincidir exactamente con `cantidad` y los animales deben pertenecer al establecimiento.

#### Ejemplo de Request (RODEO)

```json
{
  "tipoSeguimiento": "RODEO",
  "idLote": "550e8400-e29b-41d4-a716-446655440000",
  "tempTanque": 4.5,
  "destino": "INDUSTRIA",
  "idProducto": "550e8400-e29b-41d4-a716-446655440001",
  "cantidad": 100,
  "unidad": "kg",
  "fechaProduccion": "15/05/2026",
  "cantBajadas": 2,
  "idRodeo": "550e8400-e29b-41d4-a716-446655440003"
}
```

#### Ejemplo de Request (INDIVIDUAL)

```json
{
  "tipoSeguimiento": "INDIVIDUAL",
  "idLote": "550e8400-e29b-41d4-a716-446655440010",
  "tempTanque": 3.2,
  "destino": "VENTA_DIRECTA_MERCADO_LOCAL",
  "idProducto": "550e8400-e29b-41d4-a716-446655440001",
  "cantidad": 80,
  "unidad": "litros",
  "fechaProduccion": "15/05/2026",
  "cantBajadas": 2,
  "animales": [
    {
      "idAnimal": "550e8400-e29b-41d4-a716-446655440020",
      "litros": 40,
      "destino": "TANQUE"
    },
    {
      "idAnimal": "550e8400-e29b-41d4-a716-446655440021",
      "litros": 40,
      "destino": "TANQUE"
    }
  ]
}
```

#### Response (201 - Creado)

```json
{
  "success": true,
  "message": "Lote creado correctamente",
  "data": {
    "idLote": "550e8400-e29b-41d4-a716-446655440000",
    "numeroLote": 1,
    "fechaProduccion": "2026-05-15T12:00:00.000Z",
    "cantidad": 100,
    "unidad": "kg",
    "tempTanque": 4.5,
    "destino": "COOPERATIVA",
    "cantBajadas": 2,
    "estado": false,
    "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
    "idProducto": "550e8400-e29b-41d4-a716-446655440001",
    "idEstablecimiento": "uuid-establecimiento",
    "producto": {
      "idProducto": "550e8400-e29b-41d4-a716-446655440001",
      "nombre": "Leche Fresca",
      "categoria": "leches"
    },
    "produccionRodeos": [
      {
        "idProduccionRodeo": "uuid-produccion-rodeo",
        "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
        "idLote": "550e8400-e29b-41d4-a716-446655440000",
        "idRaza": "uuid-raza",
        "razaNombre": "HOLANDO_ARGENTINO",
        "cantVacas": 40
      }
    ]
  }
}
```

En lotes con seguimiento `RODEO` o `RODEO_UNICO`, `produccionRodeos` conserva la distribución de razas del rodeo utilizada al crear el lote. En seguimiento `INDIVIDUAL`, esta colección no se genera.

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Acceso a establecimiento no válido |
| 400 | Datos inválidos o body no coincide con el schema esperado |
| 400 | El tipo de seguimiento enviado no coincide con la configuración del establecimiento |
| 400 | El rodeo no pertenece a la configuración del establecimiento |
| 400 | Algunos animales no pertenecen al establecimiento |
| 400 | La cantidad total de producción no coincide con la cantidad del lote |
| 401 | Usuario no autenticado |
| 404 | Producto no encontrado o rodeo no encontrado |

---

### 2. Listar Lotes

**Método:** `GET`  
**Ruta:** `/lote/listar`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

#### Query Parameters

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `page` | number | No | Página de resultados |
| `limit` | number | No | Cantidad de resultados por página (máx 100) |
| `orden` | string | No | Orden de los resultados (`asc`, `desc`) |
| `estado` | boolean | No | Filtrar por estado del lote (`true` o `false`) |
| `nombre` | string | No | Buscar por texto en el nombre o producto |
| `producto` | string | No | Buscar por texto en el nombre del producto |
| `numeroLote` | number | No | Buscar por número de lote exacto |
| `fecha_desde` | string | No | Fecha inicial en formato `dd/mm/aaaa` |
| `fecha_hasta` | string | No | Fecha final en formato `dd/mm/aaaa` |

#### Ejemplo de Request

```bash
GET /lote/listar?page=1&limit=10&orden=asc&estado=false&fecha_desde=01/05/2026&fecha_hasta=15/05/2026
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440001
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440002
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Lotes listados correctamente",
  "data": {
    "page": 1,
    "limit": 10,
    "totalLotes": 1,
    "totalPaginas": 1,
    "lotes": [
      {
        "lote": {
          "idLote": "550e8400-e29b-41d4-a716-446655440000",
          "numeroLote": 123,
          "fechaProduccion": "2026-05-15T12:00:00.000Z",
          "cantidad": 100,
          "unidad": "kg",
          "estado": true,
          "idProducto": "550e8400-e29b-41d4-a716-446655440001",
          "idEstablecimiento": "uuid-establecimiento",
          "producto": {
            "idProducto": "550e8400-e29b-41d4-a716-446655440001",
            "nombre": "Leche Fresca",
            "categoria": "leches"
          },
          "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
          "cantAnimales": 15,
          "destino": "VENTA_DIRECTA_MERCADO_LOCAL",
          "tempTanque": 4.5,
          "rodeo": {
            "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
            "tipoRodeo": "PASTO",
            "costoRacion": 120,
            "cantVacas": 15
          },
          "mermas": [],
          "costosDirectos": [],
          "produccionesIndividuales": [
            {
              "idProduccionAnimal": "uuid-produccion-animal",
              "idAnimal": "550e8400-e29b-41d4-a716-446655440020",
              "litros": 40,
              "estado": "PREPARTO"
            }
          ],
          "turno": "Mañana"
        },
        "merma_porcentaje": 0
      }
    ]
  }
}
```

---

### 3. Eliminar Lote

**Método:** `DELETE`  
**Ruta:** `/lote/:idLote`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [RolEstablecimiento.ADMIN, RolEstablecimiento.OWNER]})`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `idLote` | string (UUID) | Sí | ID del lote a eliminar |

#### Ejemplo de Request

```bash
DELETE /lote/550e8400-e29b-41d4-a716-446655440000
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Lote eliminado correctamente",
  "data": null
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | No se pudo determinar el establecimiento |
| 400 | Id de lote inválido |
| 401 | Usuario no autenticado |
| 403 | Permisos insuficientes |

---

### 4. Actualizar Lote

**Método:** `PATCH`  
**Ruta:** `/lote/:idLote`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `idLote` | string (UUID) | Sí | ID del lote a actualizar |

#### Request Body

El body del request debe incluir el `tipoSeguimiento` configurado en el establecimiento y los datos de edición del lote.

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `tipoSeguimiento` | enum | Sí | `RODEO`, `RODEO_UNICO` o `INDIVIDUAL` |
| `idProducto` | string (UUID) | No | ID del producto del lote (opcional) |
| `cantidad` | number | Sí | Cantidad de producción, mayor a 0 |
| `unidad` | enum | No | Unidad de medida (`kg`, `litros`) |
| `fechaProduccion` | string | No | Fecha en formato `dd/mm/aaaa` |
| `tempTanque` | number | Condicional |
| `destino` | enum | Sí | `INDUSTRIA`, `COOPERATIVA`, `ELABORACION_PROPIA` o `VENTA_DIRECTA_MERCADO_LOCAL` |
| `cantBajadas` | integer | Sí | Cantidad de bajadas, entre 1 y 100 |

Campos adicionales según el `tipoSeguimiento`:

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `idRodeo` | string (UUID) | Sí si `tipoSeguimiento = RODEO` o `RODEO_UNICO` | ID del rodeo del establecimiento |
| `animales` | array | Sí si `tipoSeguimiento = INDIVIDUAL` | Lista de animales usados en el lote |
| `animales[].idAnimal` | string (UUID) | Sí | ID del animal |
| `animales[].litros` | number | Sí | Litros producidos por el animal |
| `animales[].destino` | enum | Sí | Destino de la producción: `TANQUE` o `DESCARTE` |
| `animales[].estado` | enum | Sí | Estado sanitario: `MASTITIS`, `PREPARTO`, `SANO`, `PROBLEMA_PODAL`, `PROBLEMA_UTERINO`, `ENFERMEDAD_GENERAL` o `TRATAMIENTO` |

> El backend valida que el `tipoSeguimiento` enviado coincida con la configuración del establecimiento. El lote debe estar en estado `false` para poder editarlo.

#### Ejemplo de Request (RODEO)

```json
{
  "tipoSeguimiento": "RODEO",
  "idProducto": "550e8400-e29b-41d4-a716-446655440001",
  "cantidad": 120,
  "unidad": "litros",
  "fechaProduccion": "16/05/2026",
  "tempTanque": 4.5,
  "destino": "ELABORACION_PROPIA",
  "cantBajadas": 2,
  "idRodeo": "550e8400-e29b-41d4-a716-446655440003"
}
```

#### Ejemplo de Request (INDIVIDUAL)

```json
{
  "tipoSeguimiento": "INDIVIDUAL",
  "idProducto": "550e8400-e29b-41d4-a716-446655440001",
  "cantidad": 80,
  "unidad": "litros",
  "fechaProduccion": "16/05/2026",
  "tempTanque": 3.5,
  "destino": "ELABORACION_PROPIA",
  "cantBajadas": 2,
  "animales": [
    {
      "idAnimal": "550e8400-e29b-41d4-a716-446655440020",
      "litros": 40,
      "destino": "TANQUE",
      "estado": "SANO"
    },
    {
      "idAnimal": "550e8400-e29b-41d4-a716-446655440021",
      "litros": 40,
      "destino": "TANQUE",
      "estado": "TRATAMIENTO"
    }
  ]
}
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Lote actualizado correctamente",
  "data": {
    "idLote": "550e8400-e29b-41d4-a716-446655440000",
    "numeroLote": 123,
    "fechaProduccion": "2026-05-16T00:00:00.000Z",
    "cantidad": 120,
    "unidad": "litros",
    "tempTanque": 4.5,
    "destino": "ELABORACION_PROPIA",
    "cantBajadas": 2,
    "estado": false,
    "idProducto": "550e8400-e29b-41d4-a716-446655440001",
    "idEstablecimiento": "uuid-establecimiento",
    "producto": {
      "idProducto": "550e8400-e29b-41d4-a716-446655440001",
      "nombre": "Leche Fresca",
      "categoria": "leches"
    },
    "produccionRodeos": [
      {
        "idProduccionRodeo": "uuid-produccion-rodeo",
        "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
        "idLote": "550e8400-e29b-41d4-a716-446655440000",
        "idRaza": "uuid-raza",
        "razaNombre": "HOLANDO_ARGENTINO",
        "cantVacas": 40
      }
    ]
  }
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | No se pudo determinar el establecimiento |
| 400 | Parámetros inválidos |
| 400 | Datos del cuerpo inválidos |
| 400 | El tipo de seguimiento enviado no coincide con la configuración del establecimiento |
| 400 | El rodeo no pertenece a la configuración del establecimiento |
| 400 | Algunos animales no pertenecen al establecimiento |
| 400 | La cantidad total de producción no coincide con la cantidad del lote |
| 401 | Usuario no autenticado |
| 404 | El lote no existe o no pertenece al establecimiento |
| 409 | No se pueden editar lotes que ya están completados |

---

### 5. Obtener Lote por ID

**Método:** `GET`  
**Ruta:** `/lote/buscar/:idLote`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `idLote` | string (UUID) | Sí | ID del lote a obtener |

#### Ejemplo de Request

```bash
GET /lote/buscar/550e8400-e29b-41d4-a716-446655440000
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Lote obtenido correctamente",
  "data": {
    "lote": {
      "idLote": "550e8400-e29b-41d4-a716-446655440000",
      "numeroLote": 123,
      "fechaProduccion": "2026-05-15T12:00:00.000Z",
      "cantidad": 100,
      "unidad": "kg",
      "estado": true,
      "tempTanque": 4.5,
      "destino": "ELABORACION_PROPIA",
      "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
      "cantAnimales": 15,
      "idProducto": "550e8400-e29b-41d4-a716-446655440001",
      "idEstablecimiento": "uuid-establecimiento",
      "turno": "Mañana",
      "rodeo": {
        "idRodeo": "550e8400-e29b-41d4-a716-446655440003",
        "tipoRodeo": "PASTO",
        "costoRacion": 120,
        "cantVacas": 15
      },
      "producto": {
        "idProducto": "550e8400-e29b-41d4-a716-446655440001",
        "nombre": "Leche Fresca",
        "categoria": "leches"
      },
      "mermas": [
        {
          "idMerma": "uuid-merma",
          "tipo": "Natural",
          "cantidad": 5.5,
          "fechaCreacion": "2026-05-15T13:00:00.000Z"
        }
      ],
      "costosDirectos": [
        {
          "idCostoDirecto": "uuid-costo",
          "concepto": "insumos_basicos",
          "monto": 150.5,
          "observaciones": "Costo de insumos",
          "fechaCreacion": "2026-05-15T13:00:00.000Z"
        }
      ],
      "produccionesIndividuales": [
        {
          "idProduccionAnimal": "uuid-produccion-animal",
          "idAnimal": "550e8400-e29b-41d4-a716-446655440020",
          "litros": 40,
          "estado": "PREPARTO"
        }
      ]
    },
    "alertas": null,
    "alertasError": null
  }
}
```

> Por ahora `alertas` y `alertasError` siempre vienen en `null`: la consulta de alertas está desactivada en el código hasta que se retome la parte de IA.

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | No se pudo determinar el establecimiento |
| 400 | Parámetros inválidos |
| 401 | Usuario no autenticado |

---

### 6. Completar Lote

**Método:** `POST`  
**Ruta:** `/lote/completar/:idLote`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `aiLimiter`

#### Parámetros de Ruta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `idLote` | string (UUID) | Sí | ID del lote que se desea cerrar | 

> Esta operación no recibe body. Requiere que el lote exista y que aún esté abierto (`estado = false`). Si la validación pasa, el backend actualiza el lote a `estado = true` y dispara el análisis de IA asociado al lote en segundo plano.

#### Ejemplo de Request

```bash
POST /lote/completar/550e8400-e29b-41d4-a716-446655440000
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Lote completado correctamente",
  "data": {
    "idLote": "550e8400-e29b-41d4-a716-446655440000",
    "idEstablecimiento": "550e8400-e29b-41d4-a716-446655440001",
    "estado": true,
    ...Datos del lote
  }
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Parámetros inválidos |
| 400 | El lote ya está completado |
| 401 | Usuario no autenticado |
| 404 | El lote no existe |

---


## 7. Obtener categorias de destino (VentaLeche) para el select

**Método:** `GET`  
**Ruta:** `/api/lote/destino/form-data`


### Response `200`

```json
{
    "statusCode": 200,
    "message": "Formdata obtenido correctamente",
    "data": {
        "categorias": [
            {
                "label": "Industria",
                "value": "INDUSTRIA"
            },
            {
                "label": "Cooperativa",
                "value": "COOPERATIVA"
            },
            {
                "label": "Elaboración propia",
                "value": "ELABORACION_PROPIA"
            },
            {
                "label": "Venta directa mercado local",
                "value": "VENTA_DIRECTA_MERCADO_LOCAL"
            }
        ]
    },
    "success": true
}
```
## Notas

- La fecha de producción debe estar en formato `dd/mm/aaaa`
- La fecha debe estar entre la fecha actual y 7 días anteriores
- Las unidades válidas son: `kg`, `litros`
- Las respuestas siguen el formato estándar `ApiResponse`