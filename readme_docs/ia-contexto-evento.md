# Integración interna del módulo de IA

Este documento describe los dos intercambios entre Node.js y el servicio de Python:

1. La consulta del contexto productivo de un evento mediante `GET`.
2. El envío del payload para ejecutar el análisis mediante `POST`.

## A. Consulta de contexto productivo (`GET`)

### 1. Objetivo

El endpoint permite que el servicio de Python obtenga el contexto productivo asociado a un evento de IA registrado en Tambo360.

La información se obtiene desde el backend Node.js mediante Prisma. Python no accede directamente a la base de datos.

### 2. Endpoint

`GET /internal/ia/eventos/:idEvento/contexto`

### Parámetros

| Parámetro | Ubicación | Descripción |
|---|---|---|
| `idEvento` | Path | Identificador UUID del evento de IA. |
| `x-establecimiento-id` | Header | Identificador UUID del establecimiento. |

### Validaciones

- El identificador del evento debe ser un UUID válido.
- El identificador del establecimiento debe ser un UUID válido.
- El evento debe existir y pertenecer al establecimiento indicado.
- Debe existir una configuración asociada al establecimiento.

### 3. Información devuelta

La respuesta contiene tres elementos principales:

- `evento`: datos generales del evento y tipo de seguimiento.
- `movimientos`: movimientos de animales asociados al período del análisis.
- `historialProduccion`: historial productivo de los animales cuando el seguimiento es individual.

#### 3.1. Seguimiento individual

Cuando el establecimiento utiliza seguimiento `INDIVIDUAL`:

- Se devuelven los movimientos correspondientes al período del análisis.
- Cada movimiento incluye los datos de los animales asociados.
- Se recuperan hasta 30 producciones históricas por animal.
- Se excluye el lote actual del historial para evitar duplicar la producción que Python ya recibe por otro medio.
- El historial se agrupa por identificador de animal.

#### 3.2. Seguimiento por rodeos

Cuando el seguimiento no es individual, los movimientos se agrupan en:

- `ingresos`
- `egresos`
- `transferencias`

El historial individual de producción no se devuelve para estos tipos de seguimiento.

### 4. Determinación del período del análisis

Para limitar los movimientos al período correspondiente, el backend obtiene las fechas desde las entidades productivas existentes.

#### Eventos de cierre de lote (`LOT_CLOSED`)

El período se obtiene desde `PromedioProductivo`, utilizando el ámbito correspondiente al seguimiento y al tipo de rodeo:

| Seguimiento | Tipo de rodeo | Ámbito de PromedioProductivo |
|---|---|---|
| `INDIVIDUAL` | No aplica | `INDIVIDUAL` |
| `RODEO` | `ALTA_PRODUCCION` | `RODEO_ALTO` |
| `RODEO` | `BAJA_PRODUCCION` | `RODEO_BAJO` |
| `RODEO_UNICO` | `UNICO_ORDENIE` o `UNICO_SECA` | `RODEO_UNICO` |

Si no se puede determinar un ámbito o no existe un período válido, no se consultan movimientos sin límite temporal.

#### Eventos de cierre mensual (`MONTH_CLOSED`)

El período se obtiene desde el `ResumenMensual` asociado al evento, utilizando sus fechas `fechaDesde` y `fechaHasta`.

### 5. Limitación de la solución actual

Actualmente, las fechas del período no se guardan como una copia dentro de `AiAnalysisEvent`.

En su lugar, el backend consulta dinámicamente las entidades `PromedioProductivo` o `ResumenMensual` cuando Python solicita el contexto.

Esto implica que el período recuperado podría cambiar si se actualizan los datos de origen.

**Ejemplo:**

1. El 10 de noviembre se genera un evento de IA correspondiente al período del 1 al 31 de octubre.
2. Posteriormente, el 15 de noviembre se actualiza el promedio productivo y su período pasa a ser del 15 de octubre al 14 de noviembre.
3. Si se vuelve a consultar el evento generado el 10 de noviembre, el backend podría recuperar el período actualizado en lugar del período original.

Por lo tanto, el período utilizado en una consulta posterior podría no coincidir con el que se utilizó al momento de crear el evento.

#### Mejora propuesta para el futuro

Como mejora de arquitectura, se propone evaluar la incorporación de los campos `periodoDesde` y `periodoHasta` en `AiAnalysisEvent`.

De esta manera, al crear el evento se guardaría una copia del período utilizado en el análisis.

Esto permitiría:

- Mantener el período original del evento.
- Evitar que las actualizaciones posteriores de los promedios modifiquen el contexto de eventos anteriores.
- Garantizar mayor consistencia en reintentos y consultas históricas.

Esta mejora queda como propuesta para evaluar con el equipo y no forma parte de la implementación actual de la issue.

### 6. Comportamiento cuando no existe un período válido

Si el backend no puede obtener un período válido:

- `movimientos` se devuelve vacío, respetando la estructura correspondiente al tipo de seguimiento.
- No se consultan movimientos históricos sin límite de fechas.
- No se genera un error únicamente por la ausencia de movimientos o de un período disponible.

Esta decisión evita incorporar información productiva que no corresponda al análisis solicitado.

### 7. Orden y límites de los datos

- Los movimientos se ordenan por fecha de creación descendente.
- El historial de producción individual se ordena por fecha de producción descendente.
- Se recuperan como máximo 30 producciones históricas por animal.
- El lote actual se excluye del historial.

### 8. Consideraciones de seguridad

La ruta pertenece al conjunto de endpoints internos del módulo de IA.

La autenticación interna entre Node.js y Python todavía está pendiente de definición e implementación. Por lo tanto, no debe considerarse que este endpoint ya cuenta con protección mediante autenticación interna.

La comunicación entre ambos servicios deberá incorporar un mecanismo de autenticación antes de exponer esta ruta en un entorno público.

### 9. Alcance de la implementación

La implementación actual contempla:

- Validación del evento y del establecimiento.
- Obtención del tipo de seguimiento.
- Determinación del período desde las entidades existentes.
- Consulta de movimientos dentro del período.
- Agrupación de movimientos por rodeo cuando corresponde.
- Recuperación de hasta 30 producciones históricas por animal en seguimiento individual.
- Respuesta sin error cuando no existen movimientos o historial.

No contempla:

- Incorporar fechas del período en `AiAnalysisEvent`.
- Crear migraciones de base de datos.
- Modificar la generación de promedios productivos.
- Implementar la autenticación interna Node.js-Python.

Estas cuestiones quedan fuera del alcance actual y podrán evaluarse con el equipo.

## B. Envío del análisis al servicio de Python (`POST`)

### 1. Objetivo y endpoint

El cliente `ejecutarAnalisisIA` envía a Python los datos del evento para que realice el análisis y espera una respuesta con el resultado y, cuando corresponda, una alerta.

- **Método y ruta:** `POST /analyses`
- **URL base:** el valor configurado en `PYTHON_IA_URL`.
- **Content-Type:** `application/json`.
- **Body:** un objeto `AnalisisIARequest`; la propiedad `tipo` determina cuál de las dos estructuras de `datos` se debe enviar.

El cliente valida el payload antes de enviarlo y valida la respuesta recibida. Si el `idEventoIA` de la respuesta no coincide con el enviado, la respuesta se considera inválida.

### 2. Body de la solicitud (`AnalisisIARequest`)

Todos los campos de nivel superior son obligatorios:

| Campo | Tipo | Descripción y validación |
|---|---|---|
| `idEventoIA` | `string` | Identificador no vacío del evento de IA. |
| `tipo` | `TipoEventoIA` | Discriminador: `LOT_CLOSED` o `MONTH_CLOSED`. Define la estructura de `datos`. |
| `idEstablecimiento` | `string` | Identificador no vacío del establecimiento. |
| `datos` | Objeto | Datos específicos del tipo de evento, detallados a continuación. |

Los identificadores se validan como strings no vacíos; este esquema no exige que tengan formato UUID. Los valores decimales se envían como **strings numéricos** (por ejemplo, `"123.45"`), no como números JSON. Las fechas deben ser strings de fecha/hora ISO 8601 con offset de zona horaria, por ejemplo `"2026-10-01T00:00:00.000Z"`.

#### 2.1. Evento de cierre de lote (`LOT_CLOSED`)

Para este tipo, `datos` tiene la forma `DataForLotEvent`:

| Campo | Tipo | Descripción y validación |
|---|---|---|
| `datos.lote.idLote` | `string` | Identificador no vacío del lote. |
| `datos.lote.cantidad` | `string` decimal | Cantidad del lote. |
| `datos.lote.cantAnimales` | `integer` | Cantidad de animales, mayor o igual a cero. |
| `datos.lote.fechaProduccion` | `string` fecha ISO 8601 | Fecha de producción, con offset. |
| `datos.lote.listaAnimales` | Array de objetos o `null` | Cada objeto contiene `idAnimal` (string no vacío) y `litros` (string decimal). |
| `datos.contexto.tipoSeguimiento` | `TipoSeguimiento` | `RODEO`, `INDIVIDUAL` o `RODEO_UNICO`. |
| `datos.contexto.promedioProductivo.idPromedioProductivo` | `string` | Identificador no vacío del promedio. |
| `datos.contexto.promedioProductivo.ambito` | `AmbitoPromedioProductivo` | `RODEO_ALTO`, `RODEO_BAJO`, `RODEO_UNICO` o `INDIVIDUAL`. |
| `datos.contexto.promedioProductivo.promedioLitrosPorAnimal` | `string` decimal | Promedio de litros por animal. |
| `datos.contexto.promedioProductivo.cantLotes` | `integer` | Cantidad de lotes, mayor o igual a cero. |
| `datos.contexto.promedioProductivo.periodoDesde` | `string` fecha ISO 8601 o `null` | Inicio del período, con offset cuando tiene fecha. |
| `datos.contexto.promedioProductivo.periodoHasta` | `string` fecha ISO 8601 o `null` | Fin del período, con offset cuando tiene fecha. |
| `datos.contexto.promedioProductivo.lotes` | Array | Lotes incluidos en el promedio, con los campos descritos debajo. |

Cada elemento de `datos.contexto.promedioProductivo.lotes` contiene:

| Campo | Tipo | Descripción y validación |
|---|---|---|
| `idLote` | `string` | Identificador no vacío. |
| `cantLitros` | `string` decimal | Litros del lote. |
| `cantAnimales` | `integer` | Cantidad mayor o igual a cero. |
| `creadoEn` | `string` fecha ISO 8601 | Fecha con offset. |
| `mermas` | Array | Cada elemento contiene `tipo` (`TipoMerma`) y `cantidad` (string decimal). |

Los valores admitidos para `TipoMerma` son `MASTITIS`, `ESTRES_CALORICO`, `DERRAME_EN_ORDENE`, `FALLA_EQUIPO`, `RECHAZO_ANTIBIOTICOS`, `ACIDOSIS_RUMINAL`, `PERDIDA_EN_TRANSPORTE`, `VENCIMIENTO_PRODUCTO`, `DANO_POR_MANIPULACION`, `DISCREPANCIA_INVENTARIO`, `MERMA_DESCONOCIDA` y `OTRO`.

Ejemplo de body:

```json
{
  "idEventoIA": "evento-123",
  "tipo": "LOT_CLOSED",
  "idEstablecimiento": "establecimiento-456",
  "datos": {
    "lote": {
      "idLote": "lote-789",
      "cantidad": "1250.50",
      "cantAnimales": 20,
      "fechaProduccion": "2026-10-31T12:00:00.000Z",
      "listaAnimales": [
        {
          "idAnimal": "animal-001",
          "litros": "62.525"
        }
      ]
    },
    "contexto": {
      "tipoSeguimiento": "INDIVIDUAL",
      "promedioProductivo": {
        "idPromedioProductivo": "promedio-321",
        "ambito": "INDIVIDUAL",
        "promedioLitrosPorAnimal": "61.8",
        "cantLotes": 2,
        "periodoDesde": "2026-10-01T00:00:00.000Z",
        "periodoHasta": "2026-10-31T23:59:59.000Z",
        "lotes": [
          {
            "idLote": "lote-anterior-654",
            "cantLitros": "1200",
            "cantAnimales": 20,
            "creadoEn": "2026-10-15T12:00:00.000Z",
            "mermas": [
              {
                "tipo": "MASTITIS",
                "cantidad": "5"
              }
            ]
          }
        ]
      }
    }
  }
}
```

#### 2.2. Evento de cierre mensual (`MONTH_CLOSED`)

Para este tipo, `datos` tiene la forma `DataForMonthEvent`:

| Campo | Tipo | Descripción y validación |
|---|---|---|
| `idResumenMensual` | `string` | Identificador no vacío del resumen mensual. |
| `anio` | `integer` | Año del resumen. |
| `mes` | `integer` | Mes entre 1 y 12 inclusive. |
| `fechaDesde` | `string` fecha ISO 8601 | Inicio del período, con offset. |
| `fechaHasta` | `string` fecha ISO 8601 | Fin del período, con offset. |
| `cantLotes` | `integer` | Cantidad de lotes, mayor o igual a cero. |
| `litrosProduccion` | `string` decimal | Litros de producción. |
| `litrosMermas` | `string` decimal | Litros de mermas. |
| `litrosTotales` | `string` decimal | Litros totales. |
| `litrosLibres` | `string` decimal o `null` | Litros libres, si están disponibles. |
| `costosTotales` | `string` decimal | Costos totales. |
| `costoPorLitro` | `string` decimal o `null` | Costo por litro, si está disponible. |
| `costoPorCategoria` | Array | Costos agrupados por categoría. Cada elemento contiene `idResumenCostoCategoria` (string no vacío), `categoria` y `monto` (string decimal). |

Los valores admitidos para `categoria` (`CategoriaCostoResumen`) son `ALIMENTACION`, `SANIDAD`, `PERSONAL`, `ENERGIA`, `MANTENIMIENTO`, `LOGISTICA`, `SERVICIOS`, `VETERINARIO`, `INMUEBLE` y `OTRO`.

Ejemplo de body:

```json
{
  "idEventoIA": "evento-234",
  "tipo": "MONTH_CLOSED",
  "idEstablecimiento": "establecimiento-456",
  "datos": {
    "idResumenMensual": "resumen-567",
    "anio": 2026,
    "mes": 10,
    "fechaDesde": "2026-10-01T00:00:00.000Z",
    "fechaHasta": "2026-10-31T23:59:59.000Z",
    "cantLotes": 12,
    "litrosProduccion": "15000",
    "litrosMermas": "250",
    "litrosTotales": "15250",
    "litrosLibres": null,
    "costosTotales": "500000",
    "costoPorLitro": "32.79",
    "costoPorCategoria": [
      {
        "idResumenCostoCategoria": "costo-cat-890",
        "categoria": "ALIMENTACION",
        "monto": "300000"
      }
    ]
  }
}
```

### 3. Respuesta esperada (`AnalisisIAResponse`)

La respuesta debe ser un objeto JSON con `idEventoIA` no vacío y `resultado` igual a `COMPLETED` o `INSUFFICIENT_HISTORY`. El ID debe coincidir exactamente con el del body enviado.

#### 3.1. Análisis completado (`COMPLETED`)

`alerta` es obligatorio y puede ser un objeto o `null`. Cuando es un objeto:

| Campo | Tipo | Descripción y validación |
|---|---|---|
| `tipo` | `TipoAlertaIA` | `DESVIO_PRODUCTIVO` o `RESUMEN_MENSUAL`. |
| `nivel` | `NivelAlerta` | `INFORMATIVA`, `RELEVANTE` o `CRITICA`. |
| `titulo` | `string` | Texto no vacío. |
| `descripcion` | `string` | Texto no vacío. |
| `recomendacion` | `string` o `null`, opcional | Recomendación asociada a la alerta. |
| `datosContexto` | Objeto o `null`, opcional | Datos adicionales arbitrarios como pares clave-valor. |

Ejemplo con alerta:

```json
{
  "idEventoIA": "evento-123",
  "resultado": "COMPLETED",
  "alerta": {
    "tipo": "DESVIO_PRODUCTIVO",
    "nivel": "RELEVANTE",
    "titulo": "Disminución de producción",
    "descripcion": "La producción promedio por animal disminuyó respecto del período anterior.",
    "recomendacion": "Revisar el estado sanitario y la alimentación del rodeo.",
    "datosContexto": {
      "variacionPorcentual": -8.5
    }
  }
}
```

También es válido un análisis completado sin alerta:

```json
{
  "idEventoIA": "evento-123",
  "resultado": "COMPLETED",
  "alerta": null
}
```

#### 3.2. Historial insuficiente (`INSUFFICIENT_HISTORY`)

En este resultado, `alerta` debe ser `null`.

```json
{
  "idEventoIA": "evento-123",
  "resultado": "INSUFFICIENT_HISTORY",
  "alerta": null
}
```

### 4. Formato de error

Cuando Python devuelve un error con el contrato esperado, el body tiene este formato:

```json
{
  "error": {
    "codigo": "HISTORY_NOT_AVAILABLE",
    "mensaje": "No hay historial suficiente para realizar el análisis.",
    "reintentable": false,
    "detalles": [
      {
        "campo": "datos",
        "mensaje": "Se requieren más períodos de producción."
      }
    ]
  }
}
```

`codigo`, `mensaje` y `reintentable` son obligatorios; `detalles` es opcional y contiene objetos con `campo` y `mensaje`. Si la respuesta de error no cumple este formato, el cliente clasifica HTTP `429` y `5xx` como reintentables, otros códigos HTTP como no reintentables y los errores sin respuesta HTTP (por ejemplo, timeout o fallo de conexión) como errores de conexión reintentables.

Las respuestas exitosas con estructura inválida o con un `idEventoIA` distinto al enviado se rechazan como respuesta inválida, no como un análisis exitoso.
