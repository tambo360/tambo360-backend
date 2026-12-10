/**
 * @swagger
 * tags:
 *   - name: Costos
 *     description: Gestión de costos directos asociados a los lotes
 */

/**
 * @swagger
 * /costos:
 *   post:
 *     summary: Crear un nuevo costo directo
 *     description: Registra un costo asociado a un lote. El lote tiene que pertenecer al establecimiento indicado en x-establecimiento-id y estar incompleto. Roles permitidos OWNER, ADMIN y EMPLOYEE.
 *     tags: [Costos]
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
 *               - loteId
 *               - TipoCosto
 *               - monto
 *             properties:
 *               loteId:
 *                 type: string
 *                 format: uuid
 *               TipoCosto:
 *                 type: string
 *                 description: Tipo de costo. Ojo, en este endpoint el campo va con T mayúscula (en PATCH es tipoCosto).
 *                 enum:
 *                   - ALIMENTACION
 *                   - SANIDAD
 *                   - MANO_OBRA
 *                   - ENERGIA
 *                   - MANTENIMIENTO
 *                   - LOGISTICA
 *                   - OTRO
 *                 example: SANIDAD
 *               monto:
 *                 type: number
 *                 minimum: 0
 *                 exclusiveMinimum: true
 *                 maximum: 999999999
 *                 description: Mayor a 0. Se redondea a 2 decimales.
 *                 example: 1200.50
 *               observaciones:
 *                 type: string
 *                 maxLength: 500
 *                 description: No puede contener solo espacios.
 *                 example: Vacuna aplicada al rodeo
 *     responses:
 *       201:
 *         description: Costo registrado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 201
 *                 message:
 *                   type: string
 *                   example: Costo registrado correctamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     idCostoDirecto:
 *                       type: string
 *                       format: uuid
 *                     idLote:
 *                       type: string
 *                       format: uuid
 *                     tipoCosto:
 *                       type: string
 *                       example: SANIDAD
 *                     monto:
 *                       type: string
 *                       description: Decimal, viene como string
 *                       example: "1200.5"
 *                     moneda:
 *                       type: string
 *                       example: ARS
 *                     observaciones:
 *                       type: string
 *                       nullable: true
 *                     fechaCreacion:
 *                       type: string
 *                       format: date-time
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Datos inválidos o faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento, o el lote no pertenece al establecimiento
 *       404:
 *         description: Lote no encontrado
 *       409:
 *         description: El lote está completo
 *       429:
 *         description: Demasiadas solicitudes
 */

/**
 * @swagger
 * /costos/{id}:
 *   get:
 *     summary: Obtener un costo directo por ID
 *     description: Roles permitidos OWNER, ADMIN y EMPLOYEE.
 *     tags: [Costos]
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
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Costo obtenido correctamente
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
 *                   example: Operación exitosa
 *                 data:
 *                   type: object
 *                   properties:
 *                     idCostoDirecto:
 *                       type: string
 *                       format: uuid
 *                     tipoCosto:
 *                       type: string
 *                       example: SANIDAD
 *                     monto:
 *                       type: string
 *                       example: "1200.5"
 *                     observaciones:
 *                       type: string
 *                       nullable: true
 *                     fechaCreacion:
 *                       type: string
 *                       format: date-time
 *                     lote:
 *                       type: object
 *                       properties:
 *                         idLote:
 *                           type: string
 *                           format: uuid
 *                         numeroLote:
 *                           type: integer
 *                           example: 12
 *                         idEstablecimiento:
 *                           type: string
 *                           format: uuid
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: ID inválido o faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento, o el costo es de otro establecimiento
 *       404:
 *         description: Costo Directo no encontrado
 *       429:
 *         description: Demasiadas solicitudes
 *   patch:
 *     summary: Actualizar un costo directo
 *     description: Se envían solo los campos a modificar. El lote del costo tiene que estar incompleto. Roles permitidos OWNER, ADMIN y EMPLOYEE.
 *     tags: [Costos]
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
 *         name: id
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
 *             properties:
 *               tipoCosto:
 *                 type: string
 *                 enum:
 *                   - ALIMENTACION
 *                   - SANIDAD
 *                   - MANO_OBRA
 *                   - ENERGIA
 *                   - MANTENIMIENTO
 *                   - LOGISTICA
 *                   - OTRO
 *               monto:
 *                 type: number
 *                 minimum: 0
 *                 exclusiveMinimum: true
 *                 maximum: 999999999
 *                 example: 1500
 *               observaciones:
 *                 type: string
 *                 maxLength: 500
 *     responses:
 *       200:
 *         description: Costo actualizado correctamente. Devuelve el costo completo (mismos campos que en POST).
 *       400:
 *         description: Datos inválidos o faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento o rol no permitido
 *       404:
 *         description: Costo no encontrado, o su lote no existe
 *       409:
 *         description: El lote está completo
 *       429:
 *         description: Demasiadas solicitudes
 *   delete:
 *     summary: Eliminar un costo directo
 *     description: El lote del costo tiene que estar incompleto. Roles permitidos OWNER y ADMIN.
 *     tags: [Costos]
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
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Costo eliminado correctamente (data es null)
 *       400:
 *         description: ID inválido o faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento o rol no permitido (EMPLOYEE)
 *       404:
 *         description: Costo no encontrado
 *       409:
 *         description: El lote está completo
 *       429:
 *         description: Demasiadas solicitudes
 */

/**
 * @swagger
 * /costos/lote/{loteId}:
 *   get:
 *     summary: Listar todos los costos directos de un lote
 *     description: Ordenados del más nuevo al más viejo. Roles permitidos OWNER, ADMIN y EMPLOYEE.
 *     tags: [Costos]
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
 *         name: loteId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Costos obtenidos correctamente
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
 *                   example: Operación exitosa
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       idCostoDirecto:
 *                         type: string
 *                         format: uuid
 *                       tipoCosto:
 *                         type: string
 *                         example: SANIDAD
 *                       monto:
 *                         type: string
 *                         example: "1200.5"
 *                       observaciones:
 *                         type: string
 *                         nullable: true
 *                       fechaCreacion:
 *                         type: string
 *                         format: date-time
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: ID de lote inválido o faltan los headers de organización/establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Sin acceso al establecimiento, o el lote es de otro establecimiento
 *       404:
 *         description: Lote no encontrado
 *       429:
 *         description: Demasiadas solicitudes
 */