/**
 * @swagger
 * tags:
 *   - name: Establecimientos
 *     description: Operaciones sobre los establecimientos de un usuario
 */

/**
 * @swagger
 * /establecimiento/cuestionario:
 *   post:
 *     summary: Registrar cuestionario del establecimiento
 *     description: Registra la configuración del establecimiento y, según el tipo de seguimiento, sincroniza rodeos o animales. El establecimiento se toma del contexto y no se envía en el body.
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - TipoSeguimiento
 *               - cantOrdenie
 *               - tipoOrdenie
 *               - promDEL
 *               - promLitros
 *               - ventaLeche
 *               - precioLitro
 *               - ubicacion
 *             properties:
 *               TipoSeguimiento:
 *                 type: string
 *                 enum: [RODEO, RODEO_UNICO, INDIVIDUAL]
 *                 example: RODEO
 *               cantOrdenie:
 *                 type: integer
 *                 example: 2
 *               tipoOrdenie:
 *                 type: string
 *                 enum: [balde, linea, espina_de_pescado, rotativo, manual, otro]
 *                 example: linea
 *               promLitros:
 *                 type: number
 *                 example: 25.5
 *               promDEL:
 *                 type: number
 *                 minimum: 0
 *                 exclusiveMinimum: true
 *                 description: Promedio de días en leche (DEL).
 *                 example: 120
 *               ventaLeche:
 *                 type: string
 *                 enum: [INDUSTRIA, COOPERATIVA, ELABORACION_PROPIA, VENTA_DIRECTA_MERCADO_LOCAL]
 *                 example: INDUSTRIA
 *               precioLitro:
 *                 type: number
 *                 minimum: 0
 *                 exclusiveMinimum: true
 *                 example: 42.5
 *               productos:
 *                 type: array
 *                 description: Productos asociados al establecimiento. Puede incluir productos existentes o nuevos.
 *                 items:
 *                   oneOf:
 *                     - type: object
 *                       required: [tipo, idProducto, nombre]
 *                       properties:
 *                         tipo:
 *                           type: string
 *                           enum: [existente]
 *                           example: existente
 *                         idProducto:
 *                           type: string
 *                           format: uuid
 *                           example: "550e8400-e29b-41d4-a716-446655440300"
 *                         nombre:
 *                           type: string
 *                           example: Leche Fresca
 *                     - type: object
 *                       required: [tipo, nombre, categoria]
 *                       properties:
 *                         tipo:
 *                           type: string
 *                           enum: [nuevo]
 *                           example: nuevo
 *                         nombre:
 *                           type: string
 *                           example: Yogur Natural
 *                         categoria:
 *                           type: string
 *                           enum: [quesos, leches, yogures, otros]
 *                           example: yogures
 *               rodeos:
 *                 type: array
 *                 description: Requerido para RODEO y RODEO_UNICO. La cantidad de vacas se calcula sumando las cantidades de sus razas. RODEO exige al menos un rodeo de cada tipo ALTA_PRODUCCION, BAJA_PRODUCCION y VACAS_SECAS; RODEO_UNICO exige al menos un rodeo UNICO_ORDENIE y uno UNICO_SECA.
 *                 items:
 *                   type: object
 *                   required: [tipoRodeo, costoRacion, razas]
 *                   properties:
 *                     tipoRodeo:
 *                       type: string
 *                       enum: [ALTA_PRODUCCION, BAJA_PRODUCCION, VACAS_SECAS, UNICO_ORDENIE, UNICO_SECA]
 *                       example: ALTA_PRODUCCION
 *                     costoRacion:
 *                       type: number
 *                       example: 150.5
 *                     razas:
 *                       type: array
 *                       minItems: 1
 *                       items:
 *                         type: object
 *                         required: [raza, cantVacas]
 *                         properties:
 *                           raza:
 *                             type: string
 *                             enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS]
 *                             example: HOLANDO_ARGENTINO
 *                           cantVacas:
 *                             type: integer
 *                             minimum: 1
 *                             example: 40
 *               animales:
 *                 type: array
 *                 description: Requerido para INDIVIDUAL. La cantidad total de animales se calcula a partir del array. Límite de 150 animales y 2000 litros de promedio. Cada animal necesita al menos código o nombre.
 *                 items:
 *                   type: object
 *                   required: [categoria, estado, raza]
 *                   properties:
 *                     codigo:
 *                       type: string
 *                       example: A-001
 *                     nombre:
 *                       type: string
 *                       example: Animal 1
 *                     categoria:
 *                       type: string
 *                       enum: [ORDENE, SECAS]
 *                       example: ORDENE
 *                     estado:
 *                       type: string
 *                       enum: [MASTITIS, PREPARTO, SANO, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL, TRATAMIENTO]
 *                       description: Si la categoría es ORDENE, el estado tiene que ser SANO.
 *                       example: SANO
 *                     fechaNacimiento:
 *                       type: string
 *                       format: date-time
 *                       description: String convertible a fecha JavaScript.
 *                       example: "2024-01-01T00:00:00.000Z"
 *                     observacion:
 *                       type: string
 *                       example: "Animal en seguimiento"
 *                     fechaParto:
 *                       type: string
 *                       format: date-time
 *                       description: String convertible a fecha JavaScript.
 *                       example: "2026-07-20T00:00:00.000Z"
 *                     raza:
 *                       type: string
 *                       enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS]
 *                       example: HOLANDO_ARGENTINO
 *               ubicacion:
 *                 type: object
 *                 required:
 *                   - provincia
 *                   - localidad
 *                 properties:
 *                   provincia:
 *                     type: string
 *                     example: Córdoba
 *                   localidad:
 *                     type: string
 *                     example: Villa María
 *     responses:
 *       201:
 *         description: Cuestionario registrado correctamente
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
 *                   example: Cuestionario registrado correctamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: success
 *       400:
 *         description: Datos inválidos, faltan rodeos/animales, falta una raza, un animal de categoría ORDENE tiene un estado distinto de SANO o se exceden los límites del seguimiento individual
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Requiere rol OWNER o ADMIN del establecimiento y ORG_OWNER de la organización
 *       404:
 *         description: Establecimiento no encontrado
 */
/**
 * @swagger
 * /establecimiento:
 *   get:
 *     summary: Listar los establecimientos del usuario en la organización
 *     description: Devuelve la membresía del usuario en la organización indicada por x-organizacion-id, con los establecimientos a los que está asignado.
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
 *     responses:
 *       200:
 *         description: Establecimientos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Establecimientos obtenidos correctamente
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       idOrganizacionUsuario: { type: string, format: uuid }
 *                       idOrganizacion: { type: string, format: uuid }
 *                       idUsuario: { type: string, format: uuid }
 *                       rol: { type: string, example: ORG_OWNER }
 *                       estado: { type: boolean, example: true }
 *                       fechaCreacion: { type: string, format: date-time }
 *                       establecimientoOrganizacionUsuarios:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             idEstablecimientoOrganizacionUsuario: { type: string, format: uuid }
 *                             idEstablecimiento: { type: string, format: uuid }
 *                             idOrganizacionUsuario: { type: string, format: uuid }
 *                             rol: { type: string, example: OWNER }
 *                             estado: { type: boolean, example: true }
 *                             fechaCreacion: { type: string, format: date-time }
 *                             establecimiento:
 *                               type: object
 *                               properties:
 *                                 idEstablecimiento: { type: string, format: uuid }
 *                                 nombre: { type: string, example: Establecimiento Norte }
 *                                 localidad: { type: string, nullable: true, example: Rafaela }
 *                                 provincia: { type: string, nullable: true, example: Santa Fe }
 *                                 fechaCreacion: { type: string, format: date-time }
 *                                 idOrganizacion: { type: string, format: uuid }
 *                                 cuestionarioCompletado: { type: boolean, example: false }
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Falta el header x-organizacion-id
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso a la organización
 */

/**
 * @swagger
 * /establecimiento/invitacion/{idInvitacion}:
 *   delete:
 *     summary: Eliminar una invitación de establecimiento
 *     description: Elimina una invitación pendiente del establecimiento. Roles permitidos OWNER y ADMIN.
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
 *       - in: path
 *         name: idInvitacion
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la invitación a eliminar
 *     responses:
 *       200:
 *         description: Invitación eliminada correctamente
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
 *                   example: Invitación eliminada correctamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     idInvitacion:
 *                       type: string
 *                       format: uuid
 *                       example: "8e2f7b1a-3b90-4c0a-a4db-df0d2b6f4f8f"
 *                     idEstablecimiento:
 *                       type: string
 *                       format: uuid
 *                       example: "a1b2c3d4-5678-90ab-cdef-1234567890ab"
 *                     correo:
 *                       type: string
 *                       example: "usuario@dominio.com"
 *                     estado:
 *                       type: string
 *                       example: "pendiente"
 *       400:
 *         description: La invitación ya fue procesada o datos inválidos
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Permisos insuficientes o no pertenece al establecimiento
 *       404:
 *         description: Invitación no encontrada
 */
/**
 * @swagger
 * /establecimiento/invitacion:
 *   get:
 *     summary: Obtener invitaciones de establecimiento
 *     description: Lista las invitaciones del establecimiento. Solo para OWNER. Ojo, hoy responde 404 "Establecimiento no encontrado" porque en las rutas GET /establecimiento/{idEst} está declarada antes y toma "invitacion" como si fuera un ID.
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
 *         description: Invitaciones obtenidas correctamente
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
 *                   example: Invitación enviada correctamente
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         example: "8e2f7b1a-3b90-4c0a-a4db-df0d2b6f4f8f"
 *                       correo:
 *                         type: string
 *                         example: "usuario@dominio.com"
 *                       codigo:
 *                         type: string
 *                         example: "abc123def456"
 *                       estado:
 *                         type: string
 *                         example: "pendiente"
 *                       expiracion:
 *                         type: string
 *                         format: date
 *                         example: "2024-01-08"
 *                       rol:
 *                         type: string
 *                         description: Nombre legible del rol
 *                         example: Administrador del establecimiento
 *       400:
 *         description: Acceso no válido o datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: Acceso a establecimiento no válido
 *                 data:
 *                   type: object
 *                   nullable: true
 *       401:
 *         description: Usuario no autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 401
 *                 message:
 *                   type: string
 *                   example: Usuario no autenticado
 *                 data:
 *                   type: object
 *                   nullable: true
 *       403:
 *         description: Permisos insuficientes para obtener invitaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 403
 *                 message:
 *                   type: string
 *                   example: Permisos insuficientes para obtener invitaciones
 *                 data:
 *                   type: object
 *                   nullable: true
 */

/**
 * @swagger
 * /establecimiento/{idEst}:
 *   get:
 *     summary: Obtener un establecimiento por ID
 *     description: Devuelve la asignación del usuario a ese establecimiento junto con los datos del establecimiento. Si el usuario no está asignado, responde 404.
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
 *       - in: path
 *         name: idEst
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Establecimiento obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Establecimiento obtenido correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     idEstablecimientoOrganizacionUsuario: { type: string, format: uuid }
 *                     idEstablecimiento: { type: string, format: uuid }
 *                     idOrganizacionUsuario: { type: string, format: uuid }
 *                     rol: { type: string, example: OWNER }
 *                     estado: { type: boolean, example: true }
 *                     fechaCreacion: { type: string, format: date-time }
 *                     establecimiento:
 *                       type: object
 *                       properties:
 *                         idEstablecimiento: { type: string, format: uuid }
 *                         nombre: { type: string, example: Establecimiento Norte }
 *                         localidad: { type: string, nullable: true, example: Rafaela }
 *                         provincia: { type: string, nullable: true, example: Santa Fe }
 *                         fechaCreacion: { type: string, format: date-time }
 *                         idOrganizacion: { type: string, format: uuid }
 *                         cuestionarioCompletado: { type: boolean }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Falta el header x-organizacion-id
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso a la organización
 *       404:
 *         description: Establecimiento no encontrado
 */

/**
 * @swagger
 * /establecimiento/cuestionario/info:
 *   get:
 *     summary: Obtener el cuestionario del establecimiento
 *     description: Devuelve la configuración cargada en el cuestionario inicial. Roles permitidos OWNER y ADMIN. Ojo, responde con código 201 aunque es una consulta.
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
 *       201:
 *         description: Cuestionario obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 201 }
 *                 message: { type: string, example: Cuestionario obtenido correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     idEstablecimiento: { type: string, format: uuid }
 *                     tipo_seguimiento: { type: string, enum: [RODEO, RODEO_UNICO, INDIVIDUAL] }
 *                     cantidad_vacas: { type: integer, nullable: true, example: 120 }
 *                     productos:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           nombre: { type: string, example: Leche Entera }
 *                           id: { type: string, format: uuid }
 *                     ordeñe_por_dia: { type: integer, nullable: true, example: 2 }
 *                     tipo_ordeñe: { type: string, nullable: true, example: linea }
 *                     litros_por_dia: { type: number, nullable: true, example: 25.5 }
 *                     venta_leche: { type: string, nullable: true, example: INDUSTRIA }
 *                     empleados: { type: boolean, nullable: true }
 *                     cantidad_empleados: { type: integer, nullable: true }
 *                     modificado_en: { type: string, format: date-time, nullable: true }
 *                     localidad: { type: string, nullable: true }
 *                     provincia: { type: string, nullable: true }
 *                     rodeos:
 *                       type: array
 *                       description: Rodeos de la configuración (vacío en seguimiento INDIVIDUAL)
 *                       items:
 *                         type: object
 *                         properties:
 *                           idRodeo: { type: string, format: uuid }
 *                           idConfiguracion: { type: string, format: uuid }
 *                           tipoRodeo: { type: string, example: ALTA_PRODUCCION }
 *                           cantVacas: { type: integer }
 *                           costoRacion: { type: string, example: "150.5" }
 *                     animales:
 *                       type: array
 *                       description: Animales del establecimiento (vacío en seguimiento por rodeo)
 *                       items:
 *                         type: object
 *                         properties:
 *                           idAnimal: { type: string, format: uuid }
 *                           idRodeo: { type: string, format: uuid, nullable: true }
 *                           codigo: { type: string, nullable: true }
 *                           nombre: { type: string, nullable: true }
 *                           categoria: { type: string, example: ORDENE }
 *                           estado: { type: string, example: SANO }
 *                           genero: { type: string, example: HEMBRA }
 *                           activo: { type: boolean }
 *                           fechaNacimiento: { type: string, format: date-time, nullable: true }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento o rol no permitido (EMPLOYEE)
 *       404:
 *         description: Cuestionario no encontrado para este establecimiento
 */

/**
 * @swagger
 * /establecimiento/invitacion:
 *   post:
 *     summary: Invitar a un usuario al establecimiento
 *     description: Envía por email una invitación para sumarse al establecimiento con el rol indicado. Vence a los 7 días. Solo para OWNER.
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [correo, rol]
 *             properties:
 *               correo:
 *                 type: string
 *                 format: email
 *                 example: empleado@dominio.com
 *               rol:
 *                 type: string
 *                 enum: [ADMIN, EMPLOYEE]
 *                 example: EMPLOYEE
 *     responses:
 *       200:
 *         description: Invitación enviada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Invitación enviada correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     invitador:
 *                       type: object
 *                       properties:
 *                         nombre: { type: string, example: Usuario de Prueba }
 *                     establecimiento:
 *                       type: object
 *                       properties:
 *                         nombre: { type: string, example: Establecimiento Norte }
 *                     rol: { type: string, example: EMPLOYEE }
 *                     expiraEn: { type: string, format: date-time }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Correo o rol inválido, o faltan los headers de organización/establecimiento
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 400 }
 *                 message: { type: string, example: Validation error }
 *                 data:
 *                   type: object
 *                   description: Un campo por cada dato inválido, con su mensaje
 *                   example: { correo: "Correo electrónico no válido" }
 *                 success: { type: boolean, example: false }
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Solo el OWNER del establecimiento puede invitar
 *       500:
 *         description: Ya existe una invitación pendiente para ese correo (hoy sale como error interno)
 */

/**
 * @swagger
 * /establecimiento/rodeos/get:
 *   get:
 *     summary: Listar los rodeos del establecimiento
 *     description: Devuelve los rodeos de la configuración del establecimiento con sus razas, con etiquetas legibles.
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
 *         description: Rodeos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Rodeos obtenidos correctamente }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       idRodeo: { type: string, format: uuid }
 *                       label: { type: string, description: Nombre legible del tipo de rodeo, example: Rodeo Alta Producción }
 *                       value: { type: string, description: Identificador del tipo de rodeo, example: ALTA_PRODUCCION }
 *                       costoRacion: { type: string, example: "150.5" }
 *                       cantVacas: { type: integer, example: 120 }
 *                       razas:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             idRaza: { type: string, format: uuid }
 *                             nombre: { type: string, description: Nombre legible de la raza, example: Holando Argentino }
 *                             value: { type: string, description: Identificador de la raza, example: HOLANDO_ARGENTINO }
 *                             cantVacas: { type: integer, example: 80 }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento
 *       404:
 *         description: Establecimiento no encontrado
 */