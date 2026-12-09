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
 *     description: Manda por email el mensaje del formulario de contacto. No requiere autenticación. Todos los campos son obligatorios.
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
 *         description: Correo de contacto enviado correctamente (data es null)
 *       400:
 *         description: Todos los campos son requeridos
 *       429:
 *         description: Demasiadas solicitudes
 *       500:
 *         description: Error al enviar el email
 */