/**
 * @swagger
 * tags:
 *   - name: Organizaciones
 *     description: Organizaciones del usuario e invitaciones a la organización
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     OrganizacionUsuarioDetalle:
 *       type: object
 *       description: Membresía del usuario en una organización, con la organización y los establecimientos asignados.
 *       properties:
 *         idOrganizacionUsuario: { type: string, format: uuid }
 *         idOrganizacion: { type: string, format: uuid }
 *         idUsuario: { type: string, format: uuid }
 *         rol: { type: string, enum: [ORG_OWNER, ORG_ADMIN, MEMBER], example: ORG_OWNER }
 *         estado: { type: boolean, example: true }
 *         fechaCreacion: { type: string, format: date-time }
 *         organizacion:
 *           type: object
 *           properties:
 *             idOrganizacion: { type: string, format: uuid }
 *             nombre: { type: string, example: Tambo La Esperanza }
 *             fechaCreacion: { type: string, format: date-time }
 *         establecimientoOrganizacionUsuarios:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               idEstablecimientoOrganizacionUsuario: { type: string, format: uuid }
 *               idEstablecimiento: { type: string, format: uuid }
 *               idOrganizacionUsuario: { type: string, format: uuid }
 *               rol: { type: string, enum: [OWNER, ADMIN, EMPLOYEE], example: OWNER }
 *               estado: { type: boolean, example: true }
 *               fechaCreacion: { type: string, format: date-time }
 *               establecimiento:
 *                 type: object
 *                 properties:
 *                   idEstablecimiento: { type: string, format: uuid }
 *                   nombre: { type: string, example: Tambo La Esperanza }
 *                   localidad: { type: string, nullable: true, example: Rafaela }
 *                   provincia: { type: string, nullable: true, example: Santa Fe }
 *                   fechaCreacion: { type: string, format: date-time }
 *                   idOrganizacion: { type: string, format: uuid }
 *                   cuestionarioCompletado: { type: boolean, example: false }
 */

/**
 * @swagger
 * /organizacion:
 *   post:
 *     summary: Crear una organización
 *     description: Crea la organización con el usuario logueado como ORG_OWNER y, en la misma operación, un establecimiento con el mismo nombre donde queda como OWNER (con su configuración vacía). Un usuario solo puede ser dueño de una organización.
 *     tags: [Organizaciones]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre]
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Tambo La Esperanza
 *     responses:
 *       200:
 *         description: Organización y establecimiento creados. Devuelve el establecimiento creado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Organización/Establecimiento creada correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     idEstablecimiento: { type: string, format: uuid }
 *                     nombre: { type: string, example: Tambo La Esperanza }
 *                     localidad: { type: string, nullable: true }
 *                     provincia: { type: string, nullable: true }
 *                     idOrganizacion: { type: string, format: uuid }
 *                     cuestionarioCompletado: { type: boolean, example: false }
 *                     fechaCreacion: { type: string, format: date-time }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Usuario no autenticado
 *       409:
 *         description: Este usuario ya cuenta con una organización creada
 *       429:
 *         description: Demasiadas solicitudes
 *   get:
 *     summary: Listar las organizaciones del usuario
 *     description: Devuelve todas las organizaciones a las que pertenece el usuario logueado, con su rol y los establecimientos asignados en cada una.
 *     tags: [Organizaciones]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Organizaciones obtenidas correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Organizaciones obtenidas correctamente }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OrganizacionUsuarioDetalle'
 *                 success: { type: boolean, example: true }
 *       401:
 *         description: Usuario no autenticado
 *       429:
 *         description: Demasiadas solicitudes
 */

/**
 * @swagger
 * /organizacion/{id}:
 *   get:
 *     summary: Obtener una organización por ID
 *     description: Devuelve la membresía del usuario en esa organización. Si el usuario no pertenece a la organización, responde 404.
 *     tags: [Organizaciones]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Organización obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Organización obtenida correctamente }
 *                 data:
 *                   $ref: '#/components/schemas/OrganizacionUsuarioDetalle'
 *                 success: { type: boolean, example: true }
 *       401:
 *         description: Usuario no autenticado
 *       404:
 *         description: Organización no encontrada
 *       429:
 *         description: Demasiadas solicitudes
 */

/**
 * @swagger
 * /organizacion/invitacion:
 *   post:
 *     summary: Invitar a un usuario a la organización
 *     description: Envía por email una invitación para sumarse a la organización como ORG_ADMIN (el rol es fijo). Vence a los 7 días. Solo para ORG_OWNER.
 *     tags: [Organizaciones]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: x-organizacion-id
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
 *             required: [correo]
 *             properties:
 *               correo:
 *                 type: string
 *                 format: email
 *                 example: socio@dominio.com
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
 *                         nombre: { type: string }
 *                     organizacion:
 *                       type: object
 *                       properties:
 *                         nombre: { type: string }
 *                     rol: { type: string, example: ORG_ADMIN }
 *                     expiraEn: { type: string, format: date-time }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Falta el correo o el header x-organizacion-id
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Solo el ORG_OWNER puede invitar, o sin acceso a la organización
 *       429:
 *         description: Demasiadas solicitudes
 *       500:
 *         description: Ya existe una invitación pendiente para ese correo (hoy sale como error interno)
 */