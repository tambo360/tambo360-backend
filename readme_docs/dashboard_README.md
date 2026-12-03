# Documentación de Endpoints - Dashboard

## Descripción

Esta API expone métricas e información para el dashboard de un establecimiento: costos directos por categoría, resumen del mes actual con variaciones, gráfico de producción, litros libres y gráfico de costos generales.

Además, permite consultar el precio nacional de mercado de la leche por litro, obtenido desde la fuente oficial del Ministerio de Agricultura, Ganadería y Pesca (MAGyP) y almacenado en el sistema para su posterior consulta.

## Autenticación y Autorización

Todos los endpoints del router pasan por los siguientes middlewares:

- Autenticación JWT (`authenticate`).
- Contexto de organización (`orgContext`).
- Acceso a la organización (`requireOrgAccess`).
- Contexto de establecimiento (`estContext`).
- Acceso al establecimiento (`establecimientoRequireOrgAccess`).

Además, **`GET /dashboard/costos` exige rol de establecimiento `ADMIN` o `OWNER`** (`requireRoles`). Los demás endpoints no tienen restricción de rol adicional: basta con tener acceso al establecimiento.

El endpoint `GET /dashboard/precio-mercado` utiliza los mismos middlewares generales del router. Aunque consulta un precio de alcance nacional, su acceso se encuentra sujeto a la autenticación y autorización correspondientes.

## Headers Requeridos

| Header                 | Tipo          | Descripción                                   |
| ---------------------- | ------------- | --------------------------------------------- |
| `Authorization`        | string        | Token JWT de autenticación (`Bearer <token>`) |
| `x-organizacion-id`    | string (UUID) | ID de la organización                         |
| `x-establecimiento-id` | string (UUID) | ID del establecimiento                        |

## Formato de respuesta

Todas las respuestas exitosas siguen la estructura:

```json
{
  "success": true,
  "message": "Mensaje descriptivo",
  "data": {}
}
```

## Errores comunes

| Código | Mensaje                                  |
| ------ | ---------------------------------------- |
| 400    | No se pudo determinar el establecimiento |
| 401    | Usuario no autenticado                   |
| 403    | Permisos insuficientes                   |

## Resumen de endpoints

| Método | Ruta                          | Descripción                                         | Rol requerido             |
| ------ | ----------------------------- | --------------------------------------------------- | ------------------------- |
| GET    | `/dashboard/costos`           | Costos directos por categoría del mes actual        | `ADMIN` / `OWNER`         |
| GET    | `/dashboard/mes-actual`       | Resumen del mes actual y variación vs. mes anterior | Acceso al establecimiento |
| GET    | `/dashboard/grafico`          | Serie mensual de producción por producto y métrica  | Acceso al establecimiento |
| GET    | `/dashboard/litros-libres`    | Litros libres del mes actual                        | Acceso al establecimiento |
| GET    | `/dashboard/costos-generales` | Gráfico de costos generales por período             | Acceso al establecimiento |
| GET    | `/dashboard/precio-mercado`   | Precio nacional de mercado de la leche por litro    | Acceso al establecimiento |

---

## Endpoints

### 1. Costos por Categoría

**Método:** `GET`  
**Ruta:** `/dashboard/costos`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`, `requireRoles({est: [RolEstablecimiento.ADMIN, RolEstablecimiento.OWNER]})`

#### Request

No requiere body ni query params.

#### Ejemplo de Request

```bash
GET /dashboard/costos
Authorization: Bearer jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Costos por categoría obtenidos correctamente",
  "data": [
    {
      "categoria": "insumos_basicos",
      "moneda": "ARS",
      "total": 12000.5
    },
    {
      "categoria": "leche_cruda",
      "moneda": "ARS",
      "total": 8500.0
    }
  ]
}
```

#### Posibles Errores

| Código | Mensaje                                  |
| ------ | ---------------------------------------- |
| 400    | No se pudo determinar el establecimiento |
| 401    | Usuario no autenticado                   |
| 403    | Permisos insuficientes                   |

---

### 2. Resumen del Mes Actual

**Método:** `GET`  
**Ruta:** `/dashboard/mes-actual`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

Devuelve la producción y los costos del mes en curso, y la variación porcentual respecto del mes anterior.

#### Request

No requiere body ni query params.

#### Ejemplo de Request

```bash
GET /dashboard/mes-actual
Authorization: Bearer jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "statusCode": 200,
  "message": "Resumen del mes actual",
  "data": {
    "actual": {
      "litros": 3029.9,
      "mermas": 301.9,
      "costos": 203550,
      "litrosLibres": 2985.3888888888887,
      "precioMercado": {
        "precio": 543.01,
        "mes": 9,
        "anio": 2026
      }
    },
    "variaciones": {
      "litros": -90.50744547866924,
      "mermas": -74.36093418259023,
      "costos": -97.44914103536928,
      "precioMercado": 2.45
    },
    "mesPrevio": "Noviembre"
  },
  "success": true
}
```

| Campo                         | Tipo           | Descripción                                                                        |
| ----------------------------- | -------------- | ---------------------------------------------------------------------------------- |
| `actual.litros`               | number         | Cantidad producida de la categoría `leches` (unica por ahora) en el mes actual     |
| `actual.mermas`               | number         | Suma de mermas de todos los lotes del mes                                          |
| `actual.costos`               | number         | Suma de costos directos de todos los lotes del mes                                 |
| `actual.litrosLibres`         | number         | Calculo de los litros libres en el mes                                             |
| `actual.precioMercado.precio` | number         | Precio de mercado en el mes                                                        |
| `actual.precioMercado.mes`    | number         | Mes para referencia                                                                |
| `actual.precioMercado.anio`   | number         | año para referencia                                                                |
| `variaciones.*`               | number \| null | Variación porcentual vs. el mes anterior. `null` si el valor del mes anterior es 0 |
| `mesPrevio`                   | string         | Nombre del mes anterior                                                            |

#### Posibles Errores

| Código | Mensaje                                  |
| ------ | ---------------------------------------- |
| 400    | No se pudo determinar el establecimiento |
| 401    | Usuario no autenticado                   |
| 403    | Permisos insuficientes                   |

---

### 3. Gráfico de Producción

**Método:** `GET`  
**Ruta:** `/dashboard/grafico`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

Devuelve la serie mensual del producto y la métrica solicitados. Abarca los 6 meses anteriores más el mes actual (7 puntos).

#### Query Params

| Parámetro  | Tipo   | Requerido | Descripción                                                            |
| ---------- | ------ | --------- | ---------------------------------------------------------------------- |
| `producto` | string | Sí        | Categoría de producto (enum `Categoria`). Ejemplos: `leches`, `quesos` |
| `metrica`  | string | Sí        | Métrica a graficar: `cantidad`, `mermas` o `costos`                    |

#### Ejemplo de Request

```bash
GET /dashboard/grafico?producto=leches&metrica=cantidad
Authorization: Bearer jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Resumen de los ultimos 6 meses",
  "data": {
    "resultado": [
      { "mes": "abril", "anio": 2026, "valor": 12000 },
      { "mes": "mayo", "anio": 2026, "valor": 13500 },
      { "mes": "junio", "anio": 2026, "valor": 0 }
    ],
    "Lote": true
  }
}
```

| Campo               | Tipo    | Descripción                                                                                  |
| ------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `resultado`         | array   | Un elemento por mes, en orden cronológico                                                    |
| `resultado[].mes`   | string  | Nombre del mes                                                                               |
| `resultado[].anio`  | number  | Año                                                                                          |
| `resultado[].valor` | number  | Valor de la métrica para ese mes (0 si no hay datos)                                         |
| `Lote`              | boolean | `false` si el establecimiento no tiene lotes en el período (en ese caso `resultado` es `[]`) |

#### Posibles Errores

| Código | Mensaje                                   |
| ------ | ----------------------------------------- |
| 400    | No se pudo determinar el establecimiento  |
| 400    | La métrica y el producto son obligatorios |
| 400    | Producto o métrica no válidos             |
| 401    | Usuario no autenticado                    |
| 403    | Permisos insuficientes                    |

---

### 5. Gráfico de Costos Generales

**Método:** `GET`  
**Ruta:** `/dashboard/costos-generales`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`, `estContext`, `establecimientoRequireOrgAccess`

Devuelve los costos generales agrupados por período y por categoría (`tipoCosto`), con los períodos sin costos incluidos en cero.

#### Query Params

| Parámetro | Tipo   | Requerido | Descripción                                       |
| --------- | ------ | --------- | ------------------------------------------------- |
| `periodo` | string | No        | `7dias`, `1mes` o `6meses`. Por defecto: `6meses` |

Comportamiento de cada período:

| Valor    | Rango                                                            | Agrupación               |
| -------- | ---------------------------------------------------------------- | ------------------------ |
| `7dias`  | Hoy y los 6 días anteriores                                      | Una fila por día         |
| `1mes`   | Mes calendario actual, hasta hoy                                 | Una fila (el mes actual) |
| `6meses` | Los 6 meses calendario anteriores, **sin incluir el mes actual** | Una fila por mes         |

#### Ejemplo de Request

```bash
GET /dashboard/costos-generales?periodo=6meses
Authorization: Bearer jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
x-establecimiento-id: 550e8400-e29b-41d4-a716-446655440001
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Gráfico de costos generales obtenido correctamente",
  "data": {
    "periodo": "6meses",
    "fechaInicio": "2026-04-01T00:00:00.000Z",
    "fechaFin": "2026-09-30T23:59:59.999Z",
    "categorias": ["alquiler", "sueldos"],
    "datos": [
      {
        "periodo": "abril",
        "clave": "2026-04",
        "anio": 2026,
        "total": 150000,
        "alquiler": 50000,
        "sueldos": 100000
      },
      {
        "periodo": "mayo",
        "clave": "2026-05",
        "anio": 2026,
        "total": 0,
        "alquiler": 0,
        "sueldos": 0
      }
    ]
  }
}
```

| Campo                      | Tipo              | Descripción                                                               |
| -------------------------- | ----------------- | ------------------------------------------------------------------------- |
| `periodo`                  | string            | Período solicitado                                                        |
| `fechaInicio` / `fechaFin` | string (ISO 8601) | Rango consultado                                                          |
| `categorias`               | string[]          | Categorías (`tipoCosto`) presentes en el rango, ordenadas alfabéticamente |
| `datos`                    | array             | Una fila por día (`7dias`) o por mes (`1mes`, `6meses`)                   |
| `datos[].periodo`          | string            | Etiqueta: `dd/mm` para `7dias`, nombre del mes para `1mes` y `6meses`     |
| `datos[].clave`            | string            | `YYYY-MM-DD` para `7dias`, `YYYY-MM` para meses                           |
| `datos[].anio`             | number            | Año                                                                       |
| `datos[].total`            | number            | Suma de todas las categorías en esa fila                                  |
| `datos[].<categoria>`      | number            | Monto de cada categoría listada en `categorias` (0 si no hay costos)      |

#### Posibles Errores

| Código | Mensaje                                        |
| ------ | ---------------------------------------------- |
| 400    | No se pudo determinar el establecimiento       |
| 400    | El parámetro periodo debe ser un texto válido  |
| 400    | El período debe ser 7dias, 1mes o 6meses       |
| 400    | El establecimiento es obligatorio              |
| 401    | Usuario no autenticado                         |
| 403    | Permisos insuficientes                         |
| 500    | Se encontró un monto de costo general inválido |

---
