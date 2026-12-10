# Base de Datos - Tambo360

## Índice

- [Introducción](#introducción)
- [Modelo General](#modelo-general)
- [Usuario](#usuario)
- [Organizacion](#organizacion)
- [OrganizacionUsuario](#organizacionusuario)
- [Establecimiento](#establecimiento)
- [Establecimiento_OrganizacionUsuario](#establecimiento_organizacionusuario)
- [configuracion](#configuracion)
- [InvitacionOrganizacion](#invitacionorganizacion)
- [InvitacionEstablecimiento](#invitacionestablecimiento)
- [Producto](#producto)
- [EstablecimientoProducto](#establecimientoproducto)
- [Rodeo](#rodeo)
- [Raza](#raza)
- [MovimientoAnimal](#movimientoanimal)
- [MovimientoAnimalDetalle](#movimientoanimaldetalle)
- [Animal](#animal)
- [ProduccionAnimal](#produccionanimal)
- [ProduccionRodeo](#produccionrodeo)
- [LoteProduccion](#loteproduccion)
- [Merma](#merma)
- [CostosDirecto](#costosdirecto)
- [CostoGeneral](#costogeneral)
- [VerificarToken](#verificartoken)
- [AiAnalysisEvent](#aianalysisevent)
- [AiAnalysisExecution](#aianalysisexecution)
- [AlertaIA](#alertaia)
- [PromedioProductivo](#promedioproductivo)
- [PromedioProductivoLote](#promedioproductivolote)
- [ResumenMensual](#resumenmensual)
- [ResumenMensualCostoCategoria](#resumenmensualcostocategoria)
- [PrecioMercado](#preciomercado)
- [Resumen](#resumen)

## Introducción

La base de datos del proyecto está definida con Prisma ORM y PostgreSQL. Este documento describe el modelo de datos declarado en el schema de Prisma (`prisma/schema.prisma`), incluyendo sus entidades principales, relaciones, restricciones y convenciones observables en el modelo.

> Este documento tiene la misma información que la wiki del repo (sección Base de Datos), que además incluye el diagrama ERD y el significado de cada enum. Si cambia el schema, conviene actualizar los dos.

Convenciones generales observables en el schema:

- Los identificadores de casi todos los modelos son UUIDs de tipo String generados con `@default(uuid(7))` (UUID v7, ordenables por fecha de creación). La excepción es `VerificarToken.tokenid`, que usa `@default(uuid())` (UUID v4).
- Existen campos de tipo `DateTime` con valores por defecto `now()` para registrar fechas de creación.
- Solo algunos modelos tienen un campo de última actualización automático (`actualizadoEn` con `@updatedAt`): `AiAnalysisEvent`, `PromedioProductivo` y `PrecioMercado`.
- Se utilizan booleanos para representar estados o flags simples, como `activo`, `verificado`, `estado` o `visto`.
- No hay campos de borrado lógico tipo `deletedAt`. Para "dar de baja" sin borrar se usan flags como `activo` (en `Usuario` y `Animal`) o `estado` (en las tablas de pertenencia).
- Los montos se guardan como `Decimal` y la API los devuelve como **string** (por ejemplo `"1250.50"`), salvo que el endpoint los convierta.
- Los modelos utilizan enums para limitar valores de determinados campos.

## Modelo General

El modelo de datos organiza la información alrededor de organizaciones, establecimientos, rodeos, animales, lotes de producción y productos. La estructura central puede resumirse de la siguiente manera:

```text
Usuario
├── OrganizacionUsuario ──> Organizacion
│   │                        ├── Producto (propios de la organización)
│   │                        └── Establecimiento
│   │                            ├── configuracion
│   │                            │   ├── Rodeo
│   │                            │   │   └── Raza
│   │                            │   └── MovimientoAnimal
│   │                            │       └── MovimientoAnimalDetalle
│   │                            ├── Animal
│   │                            ├── EstablecimientoProducto ──> Producto
│   │                            ├── CostoGeneral
│   │                            └── LoteProduccion
│   │                                ├── Merma
│   │                                ├── CostosDirecto
│   │                                ├── ProduccionRodeo
│   │                                └── ProduccionAnimal
│   └── Establecimiento_OrganizacionUsuario ──> Establecimiento
├── InvitacionOrganizacion
├── InvitacionEstablecimiento
└── VerificarToken
```

Además, existen modelos de métricas, cierre mensual, análisis con IA y datos externos:

```text
Establecimiento
├── PromedioProductivo
│   └── PromedioProductivoLote ──> LoteProduccion
├── ResumenMensual
│   └── ResumenMensualCostoCategoria
├── AiAnalysisEvent
│   ├── AiAnalysisExecution
│   └── AlertaIA
└── AlertaIA

PrecioMercado (sin relaciones)
```

---

# Usuario

## Propósito

Representa a un usuario del sistema y su estado de autenticación y verificación.

## Relaciones

- One to Many con `InvitacionEstablecimiento` (`invitacionesEstablecimiento`).
- One to Many con `InvitacionOrganizacion` (`invitacionesOrganizacion`).
- One to Many con `OrganizacionUsuario` (`organizaciones`).
- One to Many con `VerificarToken` (`tokens`).
- One to Many con `MovimientoAnimal` (`movimientoAnimals`).

## Campos importantes

- `idUsuario`: String. Clave primaria.
- `correo`: String. Único.
- `contrasena`: String. Hasheada. No debe devolverse en la API.
- `nombre`: String(50).
- `verificado`: Boolean. Default `false`. Vuelve a `false` si cambia el correo.
- `fechaCreacion`: DateTime. Default `now()`.
- `activo`: Boolean. Default `true`. Los usuarios no se borran, se desactivan.

## Restricciones

- `idUsuario` es la clave primaria.
- `correo` es único.

## Observaciones

- El modelo actúa como entidad base para la asociación con organizaciones, establecimientos e invitaciones.
- La contraseña se guarda hasheada y no debe devolverse en la API.

---

# Organizacion

## Propósito

Representa una organización a la que pueden pertenecer usuarios y establecimientos.

## Relaciones

- One to Many con `Establecimiento` (`establecimientos`).
- One to Many con `InvitacionOrganizacion` (`invitaciones`).
- One to Many con `OrganizacionUsuario` (`usuarios`).
- One to Many con `Producto` (`productos`).

## Campos importantes

- `idOrganizacion`: String. Clave primaria.
- `nombre`: String.
- `fechaCreacion`: DateTime. Default `now()`.

## Restricciones

- `idOrganizacion` es la clave primaria.

## Observaciones

- Es el punto de agregación principal para establecimientos y productos asociados a una organización.

---

# OrganizacionUsuario

## Propósito

Modela la asociación entre un usuario y una organización, incluyendo el rol dentro de la organización.

## Relaciones

- One to Many con `Establecimiento_OrganizacionUsuario` (`establecimientoOrganizacionUsuarios`).
- Many to One con `Organizacion` mediante `idOrganizacion`.
- Many to One con `Usuario` mediante `idUsuario`.

## Campos importantes

- `idOrganizacionUsuario`: String. Clave primaria.
- `idOrganizacion`: String. FK → Organizacion.
- `idUsuario`: String. FK → Usuario.
- `rol`: RolOrganizacion. `ORG_OWNER` / `ORG_ADMIN` / `MEMBER`.
- `estado`: Boolean. Default `true`. Si es `false`, el usuario no tiene acceso a la organización.
- `fechaCreacion`: DateTime. Default `now()`.

## Restricciones

- `idOrganizacionUsuario` es la clave primaria.
- La combinación (`idOrganizacion`, `idUsuario`) es única.

## Observaciones

- Es una tabla puente entre usuarios y organizaciones.

---

# Establecimiento

## Propósito

Representa un establecimiento perteneciente a una organización.

## Relaciones

- One to Many con `Animal` (`animals`).
- One to Many con `CostoGeneral` (`costoGenerals`).
- Many to One con `Organizacion` mediante `idOrganizacion`.
- One to Many con `EstablecimientoProducto` (`establecimientoProductos`).
- One to Many con `Establecimiento_OrganizacionUsuario` (`establecimientoOrganizacionUsuarios`).
- One to Many con `InvitacionEstablecimiento` (`invitaciones`).
- One to Many con `LoteProduccion` (`loteProducciones`).
- One to Many con `configuracion` (`configuracions`).
- One to Many con `AiAnalysisEvent` (`aiAnalysisEvents`).
- One to Many con `AlertaIA` (`alertaIAs`).
- One to Many con `PromedioProductivo` (`promedioProductivos`).
- One to Many con `ResumenMensual` (`resumenMensuals`).

## Campos importantes

- `idEstablecimiento`: String. Clave primaria.
- `nombre`: String.
- `localidad`: String (opcional).
- `provincia`: String (opcional).
- `fechaCreacion`: DateTime. Default `now()`.
- `idOrganizacion`: String. FK → Organizacion.
- `cuestionarioCompletado`: Boolean. Default `false`.

## Restricciones

- `idEstablecimiento` es la clave primaria.

## Observaciones

- Es una entidad central del dominio y concentra varias relaciones de negocio y de configuración.

---

# Establecimiento_OrganizacionUsuario

## Propósito

Representa la asociación entre un usuario vinculado a una organización y un establecimiento específico, con un rol particular.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `OrganizacionUsuario` mediante `idOrganizacionUsuario`.

## Campos importantes

- `idEstablecimientoOrganizacionUsuario`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `idOrganizacionUsuario`: String. FK → OrganizacionUsuario.
- `rol`: RolEstablecimiento. `OWNER` / `ADMIN` / `EMPLOYEE`.
- `estado`: Boolean. Default `true`. Si es `false`, no tiene acceso al establecimiento.
- `fechaCreacion`: DateTime. Default `now()`.

## Restricciones

- `idEstablecimientoOrganizacionUsuario` es la clave primaria.
- La combinación (`idEstablecimiento`, `idOrganizacionUsuario`) es única.

## Observaciones

- Es una tabla puente para permisos o accesos a un establecimiento dentro de una organización.

---

# configuracion

## Propósito

Almacena parámetros de configuración de un establecimiento.

## Relaciones

- One to Many con `MovimientoAnimal` (`movimientoAnimals`).
- One to Many con `Rodeo` (`rodeos`).
- One to One con `Establecimiento` mediante `idEstablecimiento`.

## Campos importantes

- `idConfiguracion`: String. Clave primaria.
- `idEstablecimiento`: String. Único: FK → Establecimiento, relación **1 a 1** (cada establecimiento tiene una sola configuración).
- `cantVacas`: Int (opcional). Total de vacas (lo calcula el backend).
- `cantOrdenies`: Int (opcional). Ordeñes por día.
- `promLitros`: Float (opcional). Litros promedio.
- `promDEL`: Float (opcional). Días en lactancia (DEL) promedio.
- `tipoOrdenie`: TipoOrdenie (opcional).
- `ventaLeche`: VentaLeche (opcional).
- `precioLitro`: Decimal(13, 2) (opcional). Precio de venta por litro. Necesario para el resumen mensual.
- `empleados`: Boolean (opcional). ¿Tiene empleados?
- `cantEmpleados`: Int (opcional).
- `modificadoEn`: DateTime (opcional).
- `ultimoNumeroLote`: Int. Default `0`. Contador para `numeroLote`.
- `tipoSeguimiento`: TipoSeguimiento. Default `RODEO`.

## Restricciones

- `idConfiguracion` es la clave primaria.
- `idEstablecimiento` es único.

## Observaciones

- El nombre del modelo está en minúsculas, pero su rol es claramente de configuración.

---

# InvitacionOrganizacion

## Propósito

Registra invitaciones de usuarios a participar en una organización.

## Relaciones

- Many to One con `Usuario` mediante `idInvitador`.
- Many to One con `Organizacion` mediante `idOrganizacion`.

## Campos importantes

- `idInvitacion`: String. Clave primaria.
- `idOrganizacion`: String. FK → Organizacion.
- `idInvitador`: String. FK → Usuario (quien invita).
- `correo`: String. Email del invitado.
- `codigo`: String. Hash del código de invitación (el código real va solo en el link del email).
- `estado`: EstadoInvitacion. Default `pendiente`.
- `expiraEn`: DateTime. 7 días después de enviada.
- `rol`: RolOrganizacion. Rol que tendrá al aceptar.
- `creadoEn`: DateTime. Default `now()`.
- `respondidaEn`: DateTime (opcional). Se completa al aceptar o rechazar.

## Restricciones

- `idInvitacion` es la clave primaria.

## Observaciones

- El modelo captura el ciclo de una invitación desde su creación hasta su respuesta.

---

# InvitacionEstablecimiento

## Propósito

Registra invitaciones de usuarios a participar en un establecimiento.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `Usuario` mediante `idInvitador`.

## Campos importantes

- `idInvitacion`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `idInvitador`: String. FK → Usuario (quien invita).
- `correo`: String. Email del invitado.
- `codigo`: String. Hash del código de invitación (el código real va solo en el link del email).
- `estado`: EstadoInvitacion. Default `pendiente`.
- `expiraEn`: DateTime. 7 días después de enviada.
- `rol`: RolEstablecimiento. Rol que tendrá al aceptar.
- `creadoEn`: DateTime. Default `now()`.
- `respondidaEn`: DateTime (opcional). Se completa al aceptar o rechazar.

## Restricciones

- `idInvitacion` es la clave primaria.

## Observaciones

- Es análoga a la invitación a organización, pero aplicada a un establecimiento específico.

---

# Producto

## Propósito

Representa un producto del dominio, tanto de sistema como de organización específica.

## Relaciones

- One to Many con `EstablecimientoProducto` (`establecimientoProductos`).
- One to Many con `LoteProduccion` (`loteProduccions`).
- Many to One con `Organizacion` mediante `idOrganizacion` (opcional).

## Campos importantes

- `idProducto`: String. Clave primaria.
- `nombre`: String.
- `categoria`: Categoria. `quesos` / `leches` / `yogures` / `otros`.
- `esSistema`: Boolean. Default `false`. `true` = producto compartido entre organizaciones.
- `idOrganizacion`: String (opcional). FK → Organizacion. `null` en productos de sistema.
- `nombreNormalizado`: String. Para evitar duplicados por variantes de escritura.

## Restricciones

- `idProducto` es la clave primaria.
- La combinación (`nombreNormalizado`, `idOrganizacion`) es única.

## Observaciones

- El modelo soporta productos globales y productos específicos de organización.

---

# EstablecimientoProducto

## Propósito

Representa la asociación entre un establecimiento y un producto.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `Producto` mediante `idProducto`.

## Campos importantes

- `id`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `idProducto`: String. FK → Producto.

## Restricciones

- `id` es la clave primaria.
- La combinación (`idEstablecimiento`, `idProducto`) es única.

## Observaciones

- Es una tabla puente entre establecimientos y productos.

---

# Rodeo

## Propósito

Representa un rodeo asociado a una configuración de establecimiento.

## Relaciones

- One to Many con `Animal` (`animals`).
- One to Many con `LoteProduccion` (`loteProduccions`).
- Many to One con `configuracion` mediante `idConfiguracion`.
- One to Many con `Raza` (`razas`).
- One to Many con `ProduccionRodeo` (`produccionRodeos`).

## Campos importantes

- `idRodeo`: String. Clave primaria.
- `idConfiguracion`: String. FK → configuracion.
- `tipoRodeo`: TipoRodeo.
- `cantVacas`: Int. Suma de las vacas de sus razas.
- `costoRacion`: Decimal(13, 2). Costo de la ración de este rodeo.

## Restricciones

- `idRodeo` es la clave primaria.
- La combinación (`idConfiguracion`, `tipoRodeo`) es única.

## Observaciones

- Es una entidad de agrupación de animales y lotes dentro de una configuración.
- Un establecimiento no puede tener dos rodeos del mismo tipo.

---

# Raza

## Propósito

Registra cuántas vacas de cada raza hay dentro de un rodeo (por ejemplo, 80 Holando Argentino y 20 Jersey en el rodeo de alta producción).

## Relaciones

- Many to One con `Rodeo` mediante `idRodeo`.
- One to Many con `ProduccionRodeo` (`produccionRodeos`).

## Campos importantes

- `idRaza`: String. Clave primaria.
- `nombre`: Razas.
- `cantVacas`: Int. Vacas de esta raza en el rodeo.
- `idRodeo`: String. FK → Rodeo.

## Restricciones

- `idRaza` es la clave primaria.
- La combinación (`idRodeo`, `nombre`) es única.

## Observaciones

- La cantidad de vacas del rodeo es la suma de sus razas.

---

# MovimientoAnimal

## Propósito

Registra cada alta, baja o transferencia de animales: cuándo, quién la hizo, por qué motivo y cuántos animales.

## Relaciones

- Many to One con `configuracion` mediante `idConfiguracion`.
- Many to One con `Usuario` mediante `usuarioId` (opcional).
- One to Many con `MovimientoAnimalDetalle` (`detalles`).

## Campos importantes

- `idMovimiento`: String. Clave primaria.
- `idConfiguracion`: String. FK → configuracion.
- `tipo`: TipoMovimientoAnimal. `INGRESO` / `EGRESO` / `TRANSFERENCIA`.
- `motivo`: MotivoMovimientoAnimal.
- `causa`: CausaMovimientoAnimal (opcional).
- `rodeoOrigen`: String (opcional). Id del rodeo de origen. **Sin FK**.
- `rodeoDestino`: String (opcional). Id del rodeo de destino. **Sin FK**.
- `categoriaOrigen`: CategoriaAnimal (opcional).
- `categoriaDestino`: CategoriaAnimal (opcional).
- `cantidad`: Int. Cantidad de animales movidos.
- `usuarioId`: String (opcional). FK → Usuario (quién lo registró).
- `observacion`: String (opcional).
- `fechaCreacion`: DateTime. Default `now()`.
- `retorno`: DateTime (opcional). Fecha de retorno (en transferencias).

## Restricciones

- `idMovimiento` es la clave primaria.

## Observaciones

- Solo se guardan movimientos que cambian el stock.

---

# MovimientoAnimalDetalle

## Propósito

Indica qué animales puntuales participaron de un movimiento, en el seguimiento individual.

## Relaciones

- Many to One con `Animal` mediante `idAnimal`.
- Many to One con `MovimientoAnimal` mediante `idMovimiento`.

## Campos importantes

- `idMovimientoDetalle`: String. Clave primaria.
- `idMovimiento`: String. FK → MovimientoAnimal.
- `idAnimal`: String. FK → Animal.
- `fechaCreacion`: DateTime. Default `now()`.

## Restricciones

- `idMovimientoDetalle` es la clave primaria.

---

# Animal

## Propósito

Representa un animal dentro de un establecimiento y, cuando corresponde, dentro de un rodeo.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `Rodeo` mediante `idRodeo` (opcional).
- One to Many con `MovimientoAnimalDetalle` (`movimientoAnimal`).
- One to Many con `ProduccionAnimal` (`producciones`).

## Campos importantes

- `idAnimal`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `idRodeo`: String (opcional). FK → Rodeo (opcional).
- `codigo`: String (opcional). Caravana / identificador físico.
- `nombre`: String (opcional).
- `categoria`: CategoriaAnimal. `ORDENE` / `SECAS`.
- `estado`: EstadoSanitarioAnimal.
- `raza`: Razas. Default `OTRAS`.
- `activo`: Boolean. Default `true`. Pasa a `false` cuando se da de baja.
- `fechaNacimiento`: DateTime (opcional).
- `genero`: GeneroAnimal. Default `HEMBRA`.
- `fechaUltimoParto`: DateTime (opcional). Sirve para calcular días en lactancia.
- `observacion`: String (opcional).

## Restricciones

- `idAnimal` es la clave primaria.
- La combinación (`idEstablecimiento`, `codigo`) es única.

## Observaciones

- El modelo permite registrar animales con categorías y estados definidos por enums.

---

# ProduccionAnimal

## Propósito

Registra cuántos litros dio cada animal en un lote, en qué estado sanitario estaba y si su leche fue al tanque o se descartó (seguimiento individual).

## Relaciones

- Many to One con `Animal` mediante `idAnimal`.
- Many to One con `LoteProduccion` mediante `idLote`. Se borra en cascada.

## Campos importantes

- `idProduccionAnimal`: String. Clave primaria.
- `idAnimal`: String. FK → Animal.
- `idLote`: String. FK → LoteProduccion (cascade).
- `categoria`: CategoriaAnimal. Default `ORDENE`.
- `destino`: DestinoProduccion. `TANQUE` / `DESCARTE`.
- `estado`: EstadoSanitarioAnimal. Estado del animal en esa producción.
- `litros`: Decimal.

## Restricciones

- `idProduccionAnimal` es la clave primaria.

## Observaciones

- Actúa como tabla de detalle de producción a nivel individual por animal y lote.

---

# ProduccionRodeo

## Propósito

Guarda una "foto" de cuántas vacas de cada raza tenía el rodeo cuando se creó un lote.

## Relaciones

- Many to One con `Raza` mediante `idRaza`.
- Many to One con `Rodeo` mediante `idRodeo`.
- Many to One con `LoteProduccion` mediante `idLote`. Se borra en cascada.

## Campos importantes

- `idProduccionRodeo`: String. Clave primaria.
- `idRodeo`: String. FK → Rodeo.
- `idLote`: String. FK → LoteProduccion (cascade).
- `idRaza`: String. FK → Raza.
- `razaNombre`: Razas. Copia del nombre de la raza.
- `cantVacas`: Int. Vacas de esa raza en ese momento.

## Restricciones

- `idProduccionRodeo` es la clave primaria.

---

# LoteProduccion

## Propósito

Representa un lote de producción vinculado a un establecimiento, producto y, opcionalmente, un rodeo.

## Relaciones

- One to Many con `CostosDirecto` (`costosDirectos`).
- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `Producto` mediante `idProducto`.
- One to Many con `Merma` (`mermas`).
- One to Many con `ProduccionAnimal` (`produccionesIndividuales`).
- One to Many con `ProduccionRodeo` (`produccionRodeos`).
- Many to One con `Rodeo` mediante `rodeoIdRodeo` (opcional).
- One to Many con `AiAnalysisEvent` (`aiAnalysisEvents`).
- One to Many con `PromedioProductivoLote` (`promedioProductivoLotes`).

## Campos importantes

- `idLote`: String. Clave primaria.
- `numeroLote`: Int. Correlativo por establecimiento.
- `fechaProduccion`: DateTime. Default `now()`.
- `idProducto`: String. FK → Producto.
- `cantidad`: Decimal.
- `unidad`: Unidad. `kg` / `litros`.
- `idEstablecimiento`: String. FK → Establecimiento.
- `estado`: Boolean. Default `false`. `false` = incompleto, `true` = completo (inmutable).
- `destino`: TipoDestino.
- `cantBajadas`: Int. Entre 1 y 100.
- `tempTanque`: Decimal(13, 2) (opcional). Temperatura del tanque.
- `cantAnimales`: Int. Animales que aportaron al lote.
- `rodeoIdRodeo`: String (opcional). FK → Rodeo. `null` en seguimiento individual. ⚠️ Ojo con el nombre: es `rodeoIdRodeo`, no `idRodeo`.

## Restricciones

- `idLote` es la clave primaria.
- La combinación (`idEstablecimiento`, `numeroLote`) es única.

## Observaciones

- Es una entidad central para el seguimiento de producción y costos asociados.
- Un lote empieza incompleto (`estado = false`) y, una vez completado, ya no se puede modificar.
- Si el tambo trabaja por rodeo, el lote sale de un rodeo; si trabaja individual, el lote tiene el detalle por animal.

---

# Merma

## Propósito

Registra las mermas asociadas a un lote.

## Relaciones

- Many to One con `LoteProduccion` mediante `idLote`.

## Campos importantes

- `idMerma`: String. Clave primaria.
- `tipo`: TipoMerma.
- `observacion`: String (opcional).
- `cantidad`: Decimal. Mayor a 0.
- `fechaCreacion`: DateTime. Default `now()`.
- `idLote`: String. FK → LoteProduccion.

## Restricciones

- `idMerma` es la clave primaria.

## Observaciones

- El modelo captura desechos o pérdidas vinculadas a un lote específico.

---

# CostosDirecto

## Propósito

Registra costos directos asociados a un lote.

## Relaciones

- Many to One con `LoteProduccion` mediante `idLote`.

## Campos importantes

- `idCostoDirecto`: String. Clave primaria.
- `monto`: Decimal(13, 2).
- `observaciones`: String (opcional). Default `""`.
- `fechaCreacion`: DateTime. Default `now()`.
- `idLote`: String. FK → LoteProduccion, indexado.
- `moneda`: Moneda. Default `ARS`.
- `tipoCosto`: TipoCosto.

## Restricciones

- `idCostoDirecto` es la clave primaria.
- Índice sobre (`idLote`).

## Observaciones

- El modelo está orientado a costos asociados a un lote de producción.

---

# CostoGeneral

## Propósito

Registra costos generales asociados a un establecimiento.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.

## Campos importantes

- `idCostoGeneral`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento — **no** pertenece a un lote.
- `tipoCosto`: TipoCostoGeneral.
- `descripcion`: String (opcional). Default `""`.
- `monto`: Decimal(13, 2).
- `fecha`: DateTime. Default `now()`. Fecha a la que corresponde el gasto (la que se usa para filtrar por período).
- `creadoEn`: DateTime. Default `now()`. Cuándo se cargó.

## Restricciones

- `idCostoGeneral` es la clave primaria.

## Observaciones

- Se diferencia de los costos directos porque está vinculado al establecimiento y no a un lote específico.

---

# VerificarToken

## Propósito

Guarda tokens relacionados con procesos de verificación o recuperación para un usuario.

## Relaciones

- Many to One con `Usuario` mediante `idUsuario`.

## Campos importantes

- `tokenid`: String. Clave primaria.
- `idUsuario`: String. FK → Usuario.
- `tipo`: TipoToken. `verificacion` / `recuperacion`.
- `tokenHash`: String. Hash del token, nunca el token en texto plano.
- `expiraEn`: DateTime. Verificación: 24 h. Recuperación: 15 min.
- `usadoEn`: DateTime (opcional). `null` si no se usó.
- `creadoEn`: DateTime. Default `now()`.

## Restricciones

- `tokenid` es la clave primaria.
- Índice sobre (`idUsuario`, `tipo`).

## Observaciones

- El modelo está enfocado al manejo de tokens de seguridad y recuperación.

---

# AiAnalysisEvent

## Propósito

Representa un pedido de análisis con IA pendiente, que se crea al completar un lote o al cerrar el mes.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `LoteProduccion` mediante `idLote` (opcional).
- Many to One con `ResumenMensual` mediante `idResumenMensual` (opcional).
- One to Many con `AiAnalysisExecution` (`ejecuciones`).
- One to Many con `AlertaIA` (`alertas`).

## Campos importantes

- `idEventoIA`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `tipo`: TipoEventoIA. `LOT_CLOSED` / `MONTH_CLOSED`.
- `estado`: EstadoEventoIA. Default `PENDING`.
- `idLote`: String (opcional). FK → LoteProduccion (si es `LOT_CLOSED`).
- `idResumenMensual`: String (opcional). FK → ResumenMensual (si es `MONTH_CLOSED`).
- `claveIdempotencia`: String. Único. Formato: `LOT_CLOSED:<idLote>` o `MONTH_CLOSED:<idEst>:<anio>:<mes>`.
- `intentos`: Int. Default `0`.
- `iniciadoEn`: DateTime (opcional).
- `completadoEn`: DateTime (opcional).
- `ultimoError`: String (opcional).
- `creadoEn`: DateTime. Default `now()`.
- `actualizadoEn`: DateTime. Se actualiza solo en cada cambio (`@updatedAt`).
- `intentosMaximos`: Int. Default `5`.
- `proximoIntentoEn`: DateTime (opcional). Cuándo se puede reintentar.
- `bloqueadoHasta`: DateTime (opcional). Mientras un proceso lo está trabajando.
- `tokenBloqueo`: String (opcional). Identifica al proceso que lo tomó.

## Restricciones

- `idEventoIA` es la clave primaria.
- `claveIdempotencia` es único.
- Índice sobre (`estado`, `creadoEn`).
- Índice sobre (`idEstablecimiento`, `creadoEn`).
- Índice sobre (`estado`, `proximoIntentoEn`, `creadoEn`).
- Índice sobre (`estado`, `bloqueadoHasta`).

## Observaciones

- El análisis lo hace un servicio externo en Python. Si falla, se reintenta.

---

# AiAnalysisExecution

## Propósito

Registra cada intento de procesar un pedido de análisis con IA: duración, uso de LLM, tokens consumidos y error si falló.

## Relaciones

- Many to One con `AiAnalysisEvent` mediante `idEventoIA`. Se borra en cascada.

## Campos importantes

- `idEjecucionIA`: String. Clave primaria.
- `idEventoIA`: String. FK → AiAnalysisEvent (cascade).
- `numeroIntento`: Int.
- `estado`: EstadoEjecucionIA.
- `inicioEn`: DateTime. Default `now()`.
- `finEn`: DateTime (opcional).
- `duracionMs`: Int (opcional).
- `usoLLM`: Boolean. Default `false`.
- `proveedor`: String (opcional). Proveedor del modelo de lenguaje.
- `modelo`: String (opcional). Modelo usado.
- `tokensEntrada`: Int (opcional).
- `tokensSalida`: Int (opcional).
- `codigoError`: String (opcional).
- `mensajeError`: String (opcional).

## Restricciones

- `idEjecucionIA` es la clave primaria.
- La combinación (`idEventoIA`, `numeroIntento`) es única.
- Índice sobre (`idEventoIA`, `inicioEn`).

---

# AlertaIA

## Propósito

Guarda el resultado del análisis visible para el usuario: una alerta con tipo, nivel, título, descripción y recomendación.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- Many to One con `AiAnalysisEvent` mediante `idEventoIA`.

## Campos importantes

- `idAlertaIA`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `idEventoIA`: String. FK → AiAnalysisEvent.
- `tipo`: TipoAlertaIA. `DESVIO_PRODUCTIVO` / `RESUMEN_MENSUAL`.
- `nivel`: NivelAlerta. `INFORMATIVA` / `RELEVANTE` / `CRITICA`.
- `titulo`: String.
- `descripcion`: String.
- `recomendacion`: String (opcional).
- `datosContexto`: Json (opcional). Datos usados en el análisis (estructura libre).
- `visto`: Boolean. Default `false`.
- `creadoEn`: DateTime. Default `now()`.

## Restricciones

- `idAlertaIA` es la clave primaria.
- Índice sobre (`idEstablecimiento`, `creadoEn`).
- Índice sobre (`idEstablecimiento`, `visto`, `creadoEn`).
- Índice sobre (`idEventoIA`).

---

# PromedioProductivo

## Propósito

Guarda el promedio de litros por animal de un establecimiento, calculado sobre sus últimos 30 lotes completados (promedio móvil), por ámbito.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- One to Many con `PromedioProductivoLote` (`promedioProductivoLotes`).

## Campos importantes

- `idPromedioProductivo`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `ambito`: AmbitoPromedioProductivo.
- `promedioLitrosPorAnimal`: Decimal(10, 2). Sobre los últimos 30 lotes como máximo.
- `cantidadLotes`: Int. Default `0`. Lotes usados (tope 30).
- `periodoDesde`: DateTime (opcional). Fecha del lote más viejo incluido.
- `periodoHasta`: DateTime (opcional). Fecha de la última actualización.
- `actualizadoEn`: DateTime. Se actualiza solo en cada cambio (`@updatedAt`).

## Restricciones

- `idPromedioProductivo` es la clave primaria.
- La combinación (`idEstablecimiento`, `ambito`) es única.

---

# PromedioProductivoLote

## Propósito

Indica qué lotes forman parte, en este momento, de cada promedio productivo.

## Relaciones

- Many to One con `PromedioProductivo` mediante `idPromedioProductivo`.
- Many to One con `LoteProduccion` mediante `idLote`.

## Campos importantes

- `idPromedioProductivoLote`: String. Clave primaria.
- `idPromedioProductivo`: String. FK → PromedioProductivo.
- `idLote`: String. FK → LoteProduccion.
- `creadoEn`: DateTime. Default `now()`.

## Restricciones

- `idPromedioProductivoLote` es la clave primaria.
- La combinación (`idPromedioProductivo`, `idLote`) es única.

## Observaciones

- Cuando entra el lote número 31, sale el más viejo.

---

# ResumenMensual

## Propósito

Guarda el cierre de cada mes por establecimiento: lotes, litros producidos, mermas, costos, costo por litro y litros libres.

## Relaciones

- Many to One con `Establecimiento` mediante `idEstablecimiento`.
- One to Many con `ResumenMensualCostoCategoria` (`costosPorCategoria`).
- One to Many con `AiAnalysisEvent` (`eventosIA`).

## Campos importantes

- `idResumenMensual`: String. Clave primaria.
- `idEstablecimiento`: String. FK → Establecimiento.
- `anio`: Int.
- `mes`: Int. 1 a 12.
- `fechaDesde`: DateTime.
- `fechaHasta`: DateTime.
- `cantidadLotes`: Int. Default `0`.
- `litrosProduccion`: Decimal(14, 2). Default `0`.
- `litrosMermas`: Decimal(14, 2). Default `0`.
- `litrosTotales`: Decimal(14, 2). Default `0`. Producción + mermas.
- `litrosLibres`: Decimal(14, 2) (opcional). Ver la fórmula en la wiki (página "Reglas de negocio y estados", sección "Resumen mensual").
- `costosTotales`: Decimal(14, 2). Default `0`.
- `costoPorLitro`: Decimal(14, 4) (opcional).
- `calculadoEn`: DateTime. Default `now()`.

## Restricciones

- `idResumenMensual` es la clave primaria.
- La combinación (`idEstablecimiento`, `anio`, `mes`) es única.

## Observaciones

- Se genera automáticamente los primeros días del mes siguiente.

---

# ResumenMensualCostoCategoria

## Propósito

Desglosa los costos de un resumen mensual por categoría.

## Relaciones

- Many to One con `ResumenMensual` mediante `idResumenMensual`. Se borra en cascada.

## Campos importantes

- `idResumenCostoCategoria`: String. Clave primaria.
- `idResumenMensual`: String. FK → ResumenMensual (cascade).
- `categoria`: CategoriaCostoResumen.
- `monto`: Decimal(14, 2). Default `0`.

## Restricciones

- `idResumenCostoCategoria` es la clave primaria.
- La combinación (`idResumenMensual`, `categoria`) es única.

---

# PrecioMercado

## Propósito

Guarda el precio de referencia de la leche, tomado de la página de lechería del Ministerio de Agricultura (MAGyP).

## Relaciones

- No tiene relaciones con otros modelos.

## Campos importantes

- `idPrecioMercado`: String. Clave primaria.
- `precioLitro`: Decimal(14, 2). Default `0`.
- `precioLitroPrevio`: Decimal(14, 2). Default `0`. Precio del período anterior (para calcular la variación).
- `anio`: Int.
- `mes`: Int.
- `ultimaConsulta`: DateTime.
- `moneda`: Moneda. Default `ARS`.
- `fuente`: String. URL de donde se tomó el dato (MAGyP).
- `creadoEn`: DateTime. Default `now()`.
- `actualizadoEn`: DateTime. Se actualiza solo en cada cambio (`@updatedAt`).

## Restricciones

- `idPrecioMercado` es la clave primaria.
- La combinación (`mes`, `anio`) es única.

## Observaciones

- Se actualiza automáticamente el primer día de cada mes.
- En la práctica la tabla tiene **un solo registro** que se actualiza cada mes (no es un historial). `mes` y `anio` indican el período del precio vigente.

---

# Resumen

- Cantidad total de modelos: 30
- Cantidad de enums: 30
- Tablas principales: `Usuario`, `Organizacion`, `Establecimiento`, `Producto`, `Rodeo`, `Animal`, `LoteProduccion`
- Tablas puente: `OrganizacionUsuario`, `Establecimiento_OrganizacionUsuario`, `EstablecimientoProducto`, `ProduccionAnimal`, `ProduccionRodeo`, `MovimientoAnimalDetalle`, `PromedioProductivoLote`
- Tablas de configuración: `configuracion`, `Rodeo`, `Raza`
- Tablas de costos: `CostosDirecto`, `CostoGeneral`
- Tablas históricas o de registro: `MovimientoAnimal`, `MovimientoAnimalDetalle`, `ResumenMensual`, `ResumenMensualCostoCategoria`
- Tablas de métricas e IA: `PromedioProductivo`, `PromedioProductivoLote`, `AiAnalysisEvent`, `AiAnalysisExecution`, `AlertaIA`
- Datos externos: `PrecioMercado`
- Tablas eliminadas respecto de versiones anteriores de este documento: `Alerta` (reemplazada por `AlertaIA`), `PromedioCategoria` (reemplazada por `PromedioProductivo`)