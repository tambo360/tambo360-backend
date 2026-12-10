
/**
 * @swagger
 * tags:
 *   - name: Health
 *     description: Chequeo de estado del servidor (no requiere login)
 */

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Chequeo de salud del servidor
 *     description: Sirve para verificar que el back está levantado. No requiere autenticación.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: El sistema funciona correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: El sistema funciona correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     status: { type: string, example: ok }
 *                     timestamp: { type: string, format: date-time }
 *                     uptime: { type: number, description: Segundos que lleva corriendo el proceso, example: 3600.5 }
 *                 success: { type: boolean, example: true }
 *       429:
 *         description: Demasiadas solicitudes
 */