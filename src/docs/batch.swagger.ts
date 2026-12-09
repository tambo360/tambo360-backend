/**
 * @swagger
 * tags:
 *   - name: Lotes
 *     description: Gestión de lotes de producción. Todas las rutas requieren los headers x-organizacion-id y x-establecimiento-id y tienen límite de solicitudes (429 si se supera).
 */

/**
 * @swagger
 * /lote:
 *   post:
 *     summary: Crear un nuevo lote de producción
 *     tags: [Lotes]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [tipoSeguimiento, idLote, destino, idProducto, cantidad, unidad, fechaProduccion, cantBajadas, idRodeo]
 *                 properties:
 *                   tipoSeguimiento:
 *                     type: string
 *                     enum: [RODEO, RODEO_UNICO]
 *                     example: RODEO
 *                   idLote:
 *                     type: string
 *                     format: uuid
 *                     example: "550e8400-e29b-41d4-a716-446655440000"
 *                   tempTanque:
 *                     type: number
 *                     minimum: 0
 *                     exclusiveMinimum: true
 *                     description: Obligatoria únicamente cuando destino es TANQUE_FRIO.
 *                     example: 4.5
 *                   destino:
 *                     type: string
 *                     enum: [TANQUE_FRIO, VENTA, FABRICA_QUESOS]
 *                     example: TANQUE_FRIO
 *                   idProducto:
 *                     type: string
 *                     format: uuid
 *                     example: "550e8400-e29b-41d4-a716-446655440001"
 *                   cantidad:
 *                     type: number
 *                     example: 100
 *                   unidad:
 *                     type: string
 *                     enum: [kg, litros]
 *                     example: kg
 *                   fechaProduccion:
 *                     type: string
 *                     pattern: "^\\d{2}/\\d{2}/\\d{4}$"
 *                     example: "15/05/2026"
 *                   estado:
 *                     type: boolean
 *                     example: false
 *                   cantBajadas:
 *                     type: integer
 *                     minimum: 1
 *                     maximum: 100
 *                     example: 2
 *                   idRodeo:
 *                     type: string
 *                     format: uuid
 *                     example: "550e8400-e29b-41d4-a716-446655440003"
 *               - type: object
 *                 required: [tipoSeguimiento, idLote, destino, idProducto, cantidad, unidad, fechaProduccion, cantBajadas, animales]
 *                 properties:
 *                   tipoSeguimiento:
 *                     type: string
 *                     enum: [INDIVIDUAL]
 *                     example: INDIVIDUAL
 *                   idLote:
 *                     type: string
 *                     format: uuid
 *                     example: "550e8400-e29b-41d4-a716-446655440010"
 *                   tempTanque:
 *                     type: number
 *                     minimum: 0
 *                     exclusiveMinimum: true
 *                     description: Obligatoria únicamente cuando destino es TANQUE_FRIO.
 *                     example: 3.2
 *                   destino:
 *                     type: string
 *                     enum: [TANQUE_FRIO, VENTA, FABRICA_QUESOS]
 *                     example: VENTA
 *                   idProducto:
 *                     type: string
 *                     format: uuid
 *                     example: "550e8400-e29b-41d4-a716-446655440001"
 *                   cantidad:
 *                     type: number
 *                     example: 80
 *                   unidad:
 *                     type: string
 *                     enum: [kg, litros]
 *                     example: litros
 *                   fechaProduccion:
 *                     type: string
 *                     pattern: "^\\d{2}/\\d{2}/\\d{4}$"
 *                     example: "15/05/2026"
 *                   estado:
 *                     type: boolean
 *                     example: false
 *                   cantBajadas:
 *                     type: integer
 *                     minimum: 1
 *                     maximum: 100
 *                     example: 2
 *                   animales:
 *                     type: array
 *                     minItems: 1
 *                     items:
 *                       type: object
 *                       required: [idAnimal, litros, destino]
 *                       properties:
 *                         idAnimal:
 *                           type: string
 *                           format: uuid
 *                           example: "550e8400-e29b-41d4-a716-446655440020"
 *                         litros:
 *                           type: number
 *                           example: 40
 *                         destino:
 *                           type: string
 *                           enum: [TANQUE, DESCARTE]
 *                           example: TANQUE
 *     responses:
 *       201:
 *         description: Lote creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 201 }
 *                 message: { type: string, example: "Lote creado correctamente" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     idLote: { type: string, format: uuid, example: "550e8400-e29b-41d4-a716-446655440000" }
 *                     idProducto: { type: string, format: uuid, example: "550e8400-e29b-41d4-a716-446655440001" }
 *                     cantidad: { type: number, example: 100 }
 *                     unidad: { type: string, example: "kg" }
 *                     fechaProduccion: { type: string, format: date-time, example: "2026-05-15T12:00:00.000Z" }
 *                     destino: { type: string, enum: [TANQUE_FRIO, VENTA, FABRICA_QUESOS], example: "TANQUE_FRIO" }
 *                     tempTanque: { type: number, nullable: true, example: 4.5 }
 *                     cantBajadas: { type: integer, example: 2 }
 *                     estado: { type: boolean, example: false }
 *                     idRodeo: { type: string, format: uuid, nullable: true }
 *                     numeroLote: { type: integer, example: 1 }
 *                     producto:
 *                       type: object
 *                       properties:
 *                         idProducto: { type: string, format: uuid, example: "550e8400-e29b-41d4-a716-446655440001" }
 *                         nombre: { type: string, example: "Leche Fresca" }
 *                         categoria: { type: string, example: "leches" }
 *                     produccionRodeos:
 *                       type: array
 *                       description: Distribución de razas del rodeo copiada al lote al momento de la creación. Solo se devuelve para lotes por RODEO o RODEO_UNICO.
 *                       items:
 *                         type: object
 *                         properties:
 *                           idProduccionRodeo: { type: string, format: uuid }
 *                           idRodeo: { type: string, format: uuid }
 *                           idLote: { type: string, format: uuid }
 *                           idRaza: { type: string, format: uuid }
 *                           razaNombre:
 *                             type: string
 *                             enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS]
 *                           cantVacas: { type: integer, minimum: 1 }
 *       400:
 *         description: Datos inválidos, seguimiento incompatible con la configuración del establecimiento o cuerpo inválido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 400 }
 *                 message: { type: string, example: "El tipo de seguimiento enviado no coincide con la configuración del establecimiento" }
 *                 data: { type: object, nullable: true, example: null }
 *       401:
 *         description: Usuario no autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 401 }
 *                 message: { type: string, example: "Usuario no autenticado" }
 *                 data: { type: object, nullable: true, example: null }
 *       404:
 *         description: Producto o rodeo no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 404 }
 *                 message: { type: string, example: "Producto no encontrado" }
 *                 data: { type: object, nullable: true, example: null }
 */

/**
 * @swagger
 * /establecimiento/info/opciones-seguimiento:
 *   get:
 *     summary: Obtener opciones de seguimiento para crear lotes según la configuración del establecimiento
 *     description: Devuelve las opciones disponibles para crear lotes según el tipo de seguimiento configurado. Para RODEO y RODEO_UNICO devuelve los rodeos que producen (alta, baja o único de ordeñe, sin los de secas); para INDIVIDUAL devuelve los animales activos en ordeñe y sanos.
 *     tags: [Establecimientos]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Opciones de seguimiento obtenidas correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: "Opciones de creación obtenidas correctamente" }
 *                 data:
 *                   oneOf:
 *                     - type: object
 *                       required: [tipoSeguimiento, rodeos]
 *                       properties:
 *                         tipoSeguimiento:
 *                           type: string
 *                           enum: [RODEO, RODEO_UNICO]
 *                           example: RODEO
 *                         rodeos:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               idRodeo: { type: string, format: uuid }
 *                               label: { type: string, description: Etiqueta legible del tipo de rodeo, example: Rodeo Alta Producción }
 *                               value: { type: string, description: Valor identificador del tipo de rodeo, example: ALTA_PRODUCCION }
 *                               costoRacion: { type: string, description: Decimal como texto, example: "5000" }
 *                               cantVacas: { type: integer, example: 120 }
 *                               razas:
 *                                 type: array
 *                                 description: Razas configuradas para el rodeo.
 *                                 items:
 *                                   type: object
 *                                   properties:
 *                                     idRaza: { type: string, format: uuid }
 *                                     nombre: { type: string, description: Etiqueta legible de la raza, example: Holando Argentino }
 *                                     value: { type: string, description: Valor identificador de la raza, example: HOLANDO_ARGENTINO }
 *                                     cantVacas: { type: integer, example: 80 }
 *                     - type: object
 *                       required: [tipoSeguimiento, animales]
 *                       properties:
 *                         tipoSeguimiento:
 *                           type: string
 *                           enum: [INDIVIDUAL]
 *                           example: INDIVIDUAL
 *                         animales:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               idAnimal: { type: string, format: uuid }
 *                               codigo: { type: string, nullable: true }
 *                               nombre: { type: string, nullable: true }
 *                               categoria: { type: string }
 *                               estado: { type: string }
 *                               fechaNacimiento: { type: string, format: date-time, nullable: true }
 *                               raza: { type: string, description: Nombre legible de la raza, example: Holando Argentino }
 *                               value: { type: string, example: HOLANDO_ARGENTINO }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: No se pudo determinar el establecimiento
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 400 }
 *                 message: { type: string, example: "No se pudo determinar el establecimiento" }
 *                 data: { type: object, nullable: true, example: null }
 *       401:
 *         description: Usuario no autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 401 }
 *                 message: { type: string, example: "Usuario no autenticado" }
 *                 data: { type: object, nullable: true, example: null }
 *       404:
 *         description: Establecimiento no encontrado
 */

/**
 * @swagger
 * /lote/listar:
 *   get:
 *     summary: Listar todos los lotes del usuario
 *     tags: [Lotes]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: page
 *         schema:
 *           type: string
 *           pattern: "^[0-9]+$"
 *         required: false
 *         description: Número de página (la primera página es 1) (opcional)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: string
 *           pattern: "^[0-9]+$"
 *         required: false
 *         description: Cantidad de resultados por página (máx 100) (opcional)
 *       - in: query
 *         name: orden
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         required: false
 *         description: Ordenar por número de lote ('asc' o 'desc') (opcional)
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         required: false
 *         description: Filtrar por estado del lote (`true` o `false`) (opcional)
 *       - in: query
 *         name: nombre
 *         schema:
 *           type: string
 *         required: false
 *         description: Buscar por texto en el nombre o producto (opcional)
 *       - in: query
 *         name: producto
 *         schema:
 *           type: string
 *         required: false
 *         description: Buscar por texto en el nombre del producto (opcional)
 *       - in: query
 *         name: numeroLote
 *         schema:
 *           type: string
 *           pattern: "^[0-9]+$"
 *         required: false
 *         description: Filtrar por número de lote exacto (opcional)
 *       - in: query
 *         name: fecha_desde
 *         schema:
 *           type: string
 *           pattern: "^\\d{2}/\\d{2}/\\d{4}$"
 *         required: false
 *         description: Fecha inicial en formato dd/mm/aaaa (opcional)
 *       - in: query
 *         name: fecha_hasta
 *         schema:
 *           type: string
 *           pattern: "^\\d{2}/\\d{2}/\\d{4}$"
 *         required: false
 *         description: Fecha final en formato dd/mm/aaaa (opcional)
 *     responses:
 *       200:
 *         description: Lotes listados correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: "Lotes listados correctamente" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     page: { type: integer, example: 1 }
 *                     limit: { type: integer, example: 10 }
 *                     totalLotes: { type: integer, example: 30 }
 *                     totalPaginas: { type: integer, example: 2 }
 *                     lotes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           lote:
 *                             type: object
 *                             properties:
 *                               idLote: { type: string, format: uuid }
 *                               idProducto: { type: string, format: uuid }
 *                               cantidad: { type: number }
 *                               unidad: { type: string }
 *                               fechaProduccion: { type: string, format: date-time }
 *                               estado: { type: boolean }
 *                               numeroLote: { type: integer }
 *                               producto:
 *                                 type: object
 *                                 properties:
 *                                   idProducto: { type: string, format: uuid }
 *                                   nombre: { type: string }
 *                                   categoria: { type: string }
 *                               idEstablecimiento: { type: string, format: uuid }
 *                               idRodeo: { type: string, format: uuid }
 *                               cantAnimales: { type: integer }
 *                               destino: { type: string }
 *                               tempTanque: { type: number }
 *                               rodeo:
 *                                 type: object
 *                                 properties:
 *                                   idRodeo: { type: string, format: uuid }
 *                                   tipoRodeo: { type: string }
 *                                   costoRacion: { type: number }
 *                                   cantVacas: { type: integer }
 *                               mermas: { type: array, items: { type: object } }
 *                               costosDirectos: { type: array, items: { type: object } }
 *                               produccionesIndividuales:
 *                                 type: array
 *                                 items:
 *                                   type: object
 *                                   properties:
 *                                     idProduccionAnimal: { type: string, format: uuid }
 *                                     idAnimal: { type: string, format: uuid }
 *                                     litros: { type: number }
 *                                     estado: { type: string }
 *                               turno: { type: string }
 *                           merma_porcentaje: { type: number }
 *       400:
 *         description: Error de validación o usuario sin establecimiento
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 400 }
 *                 message: { type: string, example: "El usuario no tiene un establecimiento registrado" }
 *                 data: { type: object, nullable: true, example: null }
 *       401:
 *         description: Usuario no autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 401 }
 *                 message: { type: string, example: "Usuario no autenticado" }
 *                 data: { type: object, nullable: true, example: null }
 */

/**
 * @swagger
 * /lote/buscar/{idLote}:
 *   get:
 *     summary: Obtener un lote por ID
 *     tags: [Lotes]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: idLote
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del lote
 *     responses:
 *       200:
 *         description: Lote obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: "Lote obtenido correctamente" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     lote:
 *                       type: object
 *                       properties:
 *                         idLote: { type: string, format: uuid }
 *                         numeroLote: { type: integer }
 *                         fechaProduccion: { type: string, format: date-time }
 *                         cantidad: { type: string, description: Decimal como texto, example: "3029.9" }
 *                         unidad: { type: string, example: litros }
 *                         cantBajadas: { type: integer, example: 2 }
 *                         estado: { type: boolean }
 *                         tempTanque: { type: string, nullable: true, example: "4.5" }
 *                         destino: { type: string }
 *                         idProducto: { type: string, format: uuid }
 *                         idEstablecimiento: { type: string, format: uuid }
 *                         turno: { type: string }
 *                         producto:
 *                           type: object
 *                           properties:
 *                             idProducto: { type: string, format: uuid }
 *                             nombre: { type: string }
 *                             categoria: { type: string }
 *                         rodeoIdRodeo: { type: string, format: uuid, nullable: true }
 *                         cantAnimales: { type: integer }
 *                         rodeo:
 *                           type: object
 *                           properties:
 *                             idRodeo: { type: string, format: uuid }
 *                             tipoRodeo: { type: string }
 *                             costoRacion: { type: string, example: "5000" }
 *                             cantVacas: { type: integer }
 *                         establecimiento:
 *                           type: object
 *                           properties:
 *                             idEstablecimiento: { type: string, format: uuid }
 *                             nombre: { type: string }
 *                             provincia: { type: string }
 *                             localidad: { type: string }
 *                         mermas:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               idMerma: { type: string, format: uuid }
 *                               tipo: { type: string }
 *                               cantidad: { type: string, example: "301.9" }
 *                               fechaCreacion: { type: string, format: date-time }
 *                         costosDirectos:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               idCostoDirecto: { type: string, format: uuid }
 *                               tipoCosto: { type: string, example: ALIMENTACION }
 *                               monto: { type: string, example: "127483" }
 *                               moneda: { type: string, example: ARS }
 *                               observaciones: { type: string }
 *                               fechaCreacion: { type: string, format: date-time }
 *                         produccionesIndividuales:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               idProduccionAnimal: { type: string, format: uuid }
 *                               idAnimal: { type: string, format: uuid }
 *                               litros: { type: number }
 *                               estado: { type: string }
 *                     alertas:
 *                       type: array
 *                       nullable: true
 *                       description: Por ahora siempre viene null (la consulta de alertas está desactivada).
 *                       items:
 *                         type: object
 *                         properties:
 *                           id: { type: string, format: uuid }
 *                           idEstablecimiento: { type: string, format: uuid }
 *                           idLote: { type: string, format: uuid }
 *                           producto: { type: string }
 *                           categoria: { type: string }
 *                           nivel: { type: string }
 *                           descripcion: { type: string }
 *                           creadoEn: { type: string, format: date-time }
 *                           visto: { type: boolean }
 *                     alertasError: { type: string, nullable: true, description: Por ahora siempre viene null. }
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: No tiene permisos
 *       404:
 *         description: Lote no encontrado
 */

/**
 * @swagger
 * /lote/{idLote}:
 *   patch:
 *     summary: Editar un lote existente
 *     tags: [Lotes]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: idLote
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del lote a editar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [tipoSeguimiento, cantidad, destino, cantBajadas, idRodeo]
 *                 properties:
 *                   tipoSeguimiento:
 *                     type: string
 *                     enum: [RODEO, RODEO_UNICO]
 *                     example: RODEO
 *                   idProducto:
 *                     type: string
 *                     format: uuid
 *                     example: "a1b2c3d4-5678-90ab-cdef-1234567890ab"
 *                   cantidad:
 *                     type: number
 *                     example: 120
 *                   unidad:
 *                     type: string
 *                     enum: [kg, litros]
 *                     example: litros
 *                   fechaProduccion:
 *                     type: string
 *                     pattern: "^\\d{2}/\\d{2}/\\d{4}$"
 *                     example: "16/05/2026"
 *                   tempTanque:
 *                     type: number
 *                     minimum: 0
 *                     exclusiveMinimum: true
 *                     description: Obligatoria únicamente cuando destino es TANQUE_FRIO.
 *                     example: 4.5
 *                   destino:
 *                     type: string
 *                     enum: [TANQUE_FRIO, VENTA, FABRICA_QUESOS]
 *                     example: VENTA
 *                   idRodeo:
 *                     type: string
 *                     format: uuid
 *                     example: "550e8400-e29b-41d4-a716-446655440003"
 *                   cantBajadas:
 *                     type: integer
 *                     minimum: 1
 *                     maximum: 100
 *                     example: 2
 *               - type: object
 *                 required: [tipoSeguimiento, cantidad, destino, cantBajadas, animales]
 *                 properties:
 *                   tipoSeguimiento:
 *                     type: string
 *                     enum: [INDIVIDUAL]
 *                     example: INDIVIDUAL
 *                   idProducto:
 *                     type: string
 *                     format: uuid
 *                     example: "a1b2c3d4-5678-90ab-cdef-1234567890ab"
 *                   cantidad:
 *                     type: number
 *                     example: 80
 *                   unidad:
 *                     type: string
 *                     enum: [kg, litros]
 *                     example: litros
 *                   fechaProduccion:
 *                     type: string
 *                     pattern: "^\\d{2}/\\d{2}/\\d{4}$"
 *                     example: "16/05/2026"
 *                   tempTanque:
 *                     type: number
 *                     minimum: 0
 *                     exclusiveMinimum: true
 *                     description: Obligatoria únicamente cuando destino es TANQUE_FRIO.
 *                     example: 3.5
 *                   destino:
 *                     type: string
 *                     enum: [TANQUE_FRIO, VENTA, FABRICA_QUESOS]
 *                     example: TANQUE_FRIO
 *                   cantBajadas:
 *                     type: integer
 *                     minimum: 1
 *                     maximum: 100
 *                     example: 2
 *                   animales:
 *                     type: array
 *                     minItems: 1
 *                     items:
 *                       type: object
 *                       required: [idAnimal, litros, destino, estado]
 *                       properties:
 *                         idAnimal:
 *                           type: string
 *                           format: uuid
 *                           example: "550e8400-e29b-41d4-a716-446655440020"
 *                         litros:
 *                           type: number
 *                           example: 40
 *                         destino:
 *                           type: string
 *                           enum: [TANQUE, DESCARTE]
 *                           example: TANQUE
 *                         estado:
 *                           type: string
 *                           enum: [MASTITIS, PREPARTO, SANO, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL, TRATAMIENTO]
 *                           example: SANO
 *     responses:
 *       200:
 *         description: Lote actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: "Lote actualizado correctamente" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     idLote: { type: string, format: uuid, example: "550e8400-e29b-41d4-a716-446655440000" }
 *                     idProducto: { type: string, format: uuid, example: "550e8400-e29b-41d4-a716-446655440001" }
 *                     cantidad: { type: number, example: 120 }
 *                     unidad: { type: string, example: "litros" }
 *                     fechaProduccion: { type: string, format: date-time, example: "2026-05-16T00:00:00.000Z" }
 *                     tempTanque: { type: number, example: 4.5 }
 *                     destino: { type: string, example: "VENTA" }
 *                     cantBajadas: { type: integer, example: 2 }
 *                     estado: { type: boolean, example: false }
 *                     idRodeo: { type: string, format: uuid, nullable: true }
 *                     numeroLote: { type: integer, example: 123 }
 *                     producto:
 *                       type: object
 *                       properties:
 *                         idProducto: { type: string, format: uuid, example: "550e8400-e29b-41d4-a716-446655440001" }
 *                         nombre: { type: string, example: "Leche Fresca" }
 *                         categoria: { type: string, example: "leches" }
 *                     produccionRodeos:
 *                       type: array
 *                       description: Nueva distribución de razas del rodeo asociada al lote editado.
 *                       items:
 *                         type: object
 *                         properties:
 *                           idProduccionRodeo: { type: string, format: uuid }
 *                           idRodeo: { type: string, format: uuid }
 *                           idLote: { type: string, format: uuid }
 *                           idRaza: { type: string, format: uuid }
 *                           razaNombre:
 *                             type: string
 *                             enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS]
 *                           cantVacas: { type: integer, minimum: 1 }
 *       400:
 *         description: Datos inválidos o el lote no puede editarse
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 400 }
 *                 message: { type: string, example: "Datos inválidos" }
 *                 data: { type: object, nullable: true, example: null }
 *       401:
 *         description: Usuario no autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 401 }
 *                 message: { type: string, example: "Usuario no autenticado" }
 *                 data: { type: object, nullable: true, example: null }
 *       403:
 *         description: No tiene permisos
 *       404:
 *         description: Lote no encontrado
 *       409:
 *         description: El lote está completo (no se puede editar)
 */

/**
 * @swagger
 * /lote/{idLote}:
 *   delete:
 *     summary: Eliminar un lote
 *     description: Solo se pueden eliminar lotes incompletos. Roles permitidos OWNER y ADMIN.
 *     tags: [Lotes]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: idLote
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del lote a eliminar
 *     responses:
 *       200:
 *         description: Lote eliminado correctamente
 *       400:
 *         description: ID inválido o faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento o rol no permitido (EMPLOYEE)
 *       404:
 *         description: Lote no encontrado
 *       409:
 *         description: No se pueden eliminar lotes que ya están completados
 */

/**
 * @swagger
 * /lote/completar/{idLote}:
 *   post:
 *     summary: Completar un lote de producción
 *     description: >-
 *       Marca un lote como completado en la base de datos. La operación valida que el lote exista,
 *       que no esté ya cerrado y que el usuario tenga acceso al establecimiento asociado. Luego
 *       dispara la análisis de IA en segundo plano para ese lote.
 *     tags: [Lotes]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: header
 *         name: x-establecimiento-id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: idLote
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID único del lote que se desea cerrar.
 *     responses:
 *       200:
 *         description: Lote completado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Lote completado correctamente"
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     idLote:
 *                       type: string
 *                       format: uuid
 *                       example: "550e8400-e29b-41d4-a716-446655440000"
 *                     idEstablecimiento:
 *                       type: string
 *                       format: uuid
 *                       example: "550e8400-e29b-41d4-a716-446655440001"
 *                     estado:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Parámetros inválidos o el lote ya se encuentra completado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 400
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "El lote ya está completado"
 *                 data:
 *                   type: object
 *                   nullable: true
 *       401:
 *         description: Usuario no autenticado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 401
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Usuario no autenticado"
 *                 data:
 *                   type: object
 *                   nullable: true
 *       404:
 *         description: El lote no existe o no pertenece al establecimiento.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 404
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "El lote no existe o no pertenece al establecimiento"
 *                 data:
 *                   type: object
 *                   nullable: true
 */