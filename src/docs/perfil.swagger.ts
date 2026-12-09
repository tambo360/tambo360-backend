/**
 * @swagger
 * tags:
 *   - name: Perfil
 *     description: Datos de la cuenta del usuario logueado
 */

/**
 * @swagger
 * /perfil/:
 *   patch:
 *     summary: Actualizar nombre y/o correo del usuario logueado
 *     tags: [Perfil]
 *     security:
 *       - cookieAuth: []
 *     description: Debe venir al menos nombre o correo. Para cambiar el correo se requiere contraseñaActual; el usuario queda con verificado = false y se envía un mail de verificación al correo nuevo.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 50
 *                 example: Nicolás Debella
 *               correo:
 *                 type: string
 *                 format: email
 *                 minLength: 5
 *                 maxLength: 50
 *                 example: nuevo.correo@tambo360.test
 *               contraseñaActual:
 *                 type: string
 *                 description: Obligatoria si se envía correo.
 *     responses:
 *       200:
 *         description: Perfil actualizado (si cambió el correo, el mensaje pide verificarlo)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Perfil actualizado correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     idUsuario: { type: string, format: uuid }
 *                     nombre: { type: string }
 *                     correo: { type: string, format: email }
 *                     verificado: { type: boolean }
 *       400: { description: "Datos inválidos, body vacío o falta contraseñaActual al cambiar el correo" }
 *       401: { description: "Usuario no autenticado o contraseña actual incorrecta" }
 *       404: { description: "Usuario no encontrado" }
 *       409: { description: "El correo ya está en uso" }
 */
/**
 * @swagger
 * /perfil/invitaciones:
 *   get:
 *     summary: Listar las invitaciones recibidas por el usuario
 *     description: Devuelve las invitaciones sin responder que llegaron al correo del usuario logueado, separadas en invitaciones a organizaciones y a establecimientos. Incluye las vencidas.
 *     tags: [Perfil]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Invitaciones obtenidas correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Invitaciones obtenidas correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     invitaciones_organizacion:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id: { type: string, format: uuid }
 *                           correo: { type: string }
 *                           invitador: { type: string, description: Nombre de quien invitó }
 *                           estado: { type: string, example: pendiente }
 *                           rol:
 *                             type: object
 *                             properties:
 *                               rol: { type: string, example: ORG_ADMIN }
 *                               nombre: { type: string, description: Nombre legible del rol }
 *                           expiraEn: { type: string, format: date, example: "2026-12-09" }
 *                           organizacion:
 *                             type: object
 *                             properties:
 *                               id: { type: string, format: uuid }
 *                               nombre: { type: string }
 *                     invitaciones_establecimiento:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id: { type: string, format: uuid }
 *                           correo: { type: string }
 *                           invitador: { type: string }
 *                           estado: { type: string, example: pendiente }
 *                           rol:
 *                             type: object
 *                             properties:
 *                               rol: { type: string, example: EMPLOYEE }
 *                               nombre: { type: string, example: Empleado }
 *                           expiraEn: { type: string, format: date, example: "2026-12-09" }
 *                           establecimiento:
 *                             type: object
 *                             properties:
 *                               id: { type: string, format: uuid }
 *                               nombre: { type: string }
 *                           organizacion:
 *                             type: object
 *                             properties:
 *                               id: { type: string, format: uuid }
 *                               nombre: { type: string }
 *                 success: { type: boolean, example: true }
 *       401:
 *         description: Usuario no autenticado
 */

/**
 * @swagger
 * /perfil/invitaciones/org:
 *   post:
 *     summary: Aceptar o rechazar una invitación a una organización
 *     description: Al aceptar, el usuario se suma a la organización como ORG_ADMIN.
 *     tags: [Perfil]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idInvitacion, accion]
 *             properties:
 *               idInvitacion:
 *                 type: string
 *                 format: uuid
 *               accion:
 *                 type: string
 *                 enum: [aceptada, rechazada]
 *                 example: aceptada
 *     responses:
 *       200:
 *         description: Invitación respondida
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Invitaciones respondidas correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     response: { type: string, enum: [aceptada, rechazada] }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Usuario no autenticado
 *       500:
 *         description: Invitación no encontrada, ya respondida, vencida o de otro correo (hoy todos estos casos salen como error interno)
 */

/**
 * @swagger
 * /perfil/invitaciones/est:
 *   post:
 *     summary: Aceptar o rechazar una invitación a un establecimiento
 *     description: Al aceptar, el usuario se suma al establecimiento (y a su organización si todavía no pertenecía) con el rol enviado en el body.
 *     tags: [Perfil]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idInvitacion, accion, rol]
 *             properties:
 *               idInvitacion:
 *                 type: string
 *                 format: uuid
 *               accion:
 *                 type: string
 *                 enum: [aceptada, rechazada]
 *                 example: aceptada
 *               rol:
 *                 type: string
 *                 enum: [ADMIN, EMPLOYEE]
 *                 description: Rol de la invitación. Es obligatorio también al rechazar.
 *                 example: EMPLOYEE
 *     responses:
 *       200:
 *         description: Invitación respondida
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Invitaciones respondidas correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     response: { type: string, enum: [aceptada, rechazada] }
 *                 success: { type: boolean, example: true }
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Usuario no autenticado
 *       500:
 *         description: Invitación no encontrada, ya respondida, vencida, de otro correo, o el usuario ya está en el establecimiento (hoy todos estos casos salen como error interno)
 */