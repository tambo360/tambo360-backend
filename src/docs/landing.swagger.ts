/**
 * @swagger
 * tags:
 *   - name: Landing
 *     description: Endpoints de la página de inicio (no requieren login)
 */

/**
 * @swagger
 * /landing/contacto:
 *   post:
 *     summary: Enviar el formulario de contacto de la landing
 *     description: Manda por email el mensaje del formulario de contacto a la casilla del equipo (t360.arg@gmail.com). No requiere autenticación. Todos los campos son obligatorios. Ojo, si el envío del mail falla, el error solo queda en la consola del servidor y la respuesta igual es 200.
 *     tags: [Landing]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, email, telefono, mensaje]
 *             properties:
 *               nombre: { type: string, example: Juan Pérez }
 *               email: { type: string, format: email, example: juan@dominio.com }
 *               telefono: { type: string, example: "1123456789" }
 *               mensaje: { type: string, example: Quiero más información sobre Tambo360 }
 *     responses:
 *       200:
 *         description: Correo de contacto enviado correctamente (data es null). Se responde 200 aunque el envío del mail haya fallado.
 *       400:
 *         description: Todos los campos son requeridos
 *       429:
 *         description: Demasiadas solicitudes
 *       500:
 *         description: Error interno inesperado
 */