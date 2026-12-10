/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Dashboard de análisis
 */

/**
 * @swagger
 * /dashboard/costos:
 *   get:
 *     summary: Costos por categoría del mes actual
 *     description: Devuelve el total de costos directos del establecimiento en el mes actual, agrupados por tipo de costo y moneda.
 *     tags: [Dashboard]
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
 *         description: ID del establecimiento sobre el que se consulta.
 *     responses:
 *       200:
 *         description: Costos por categoría obtenidos correctamente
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
 *                   example: "Costos por categoría obtenidos correctamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       categoria:
 *                         $ref: '#/components/schemas/TipoCosto'
 *                       moneda:
 *                         $ref: '#/components/schemas/Moneda'
 *                       total:
 *                         type: number
 *                         example: 45000
 *       400:
 *         description: No se pudo determinar el establecimiento
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: No tiene permisos (requiere rol ADMIN u OWNER)
 */

/**
 * @swagger
 * /dashboard/mes-actual:
 *   get:
 *     summary: Obtener resumen del mes actual
 *     description: Devuelve los litros de leche, las mermas y los costos generales del mes actual, los litros libres y el precio de mercado, con la variación porcentual respecto al mes anterior. Desde diciembre reemplaza a los endpoints litros-libres y precio-mercado, que se cerraron.
 *     tags: [Dashboard]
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
 *         description: ID del establecimiento sobre el que se consulta.
 *     responses:
 *       200:
 *         description: Resumen del mes actual obtenido correctamente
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
 *                   example: "Resumen del mes actual"
 *                 data:
 *                   type: object
 *                   properties:
 *                     actual:
 *                       type: object
 *                       properties:
 *                         litros:
 *                           type: number
 *                           description: Litros de los lotes de leche del mes
 *                           example: 18500
 *                         mermas:
 *                           type: number
 *                           description: Suma de las mermas de todos los lotes del mes
 *                           example: 420
 *                         costos:
 *                           type: number
 *                           description: Suma de los costos generales del mes (no incluye costos directos)
 *                           example: 1250000
 *                         litrosLibres:
 *                           type: number
 *                           description: Litros producidos menos los litros necesarios para cubrir los costos al precio por litro del establecimiento
 *                           example: 12000
 *                         precioMercado:
 *                           type: object
 *                           properties:
 *                             precio:
 *                               type: number
 *                               example: 520.5
 *                             mes:
 *                               type: integer
 *                               example: 11
 *                             anio:
 *                               type: integer
 *                               example: 2026
 *                     variaciones:
 *                       type: object
 *                       description: Variación porcentual respecto al mes anterior. null cuando no hay datos del mes anterior para comparar.
 *                       properties:
 *                         litros:
 *                           type: number
 *                           nullable: true
 *                           example: 12.5
 *                         mermas:
 *                           type: number
 *                           nullable: true
 *                           example: 3.1
 *                         costos:
 *                           type: number
 *                           nullable: true
 *                           example: 8.7
 *                         precioMercado:
 *                           type: number
 *                           nullable: true
 *                           description: Variación del precio de mercado respecto del período anterior
 *                           example: 2.35
 *                     mesPrevio:
 *                       type: string
 *                       example: "Noviembre"
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: No se pudo determinar el establecimiento, o el establecimiento no tiene configurado el precio del litro de leche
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
 *                   example: "No se pudo determinar el establecimiento"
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
 *                   example: "Usuario no autenticado"
 *                 data:
 *                   type: object
 *                   nullable: true
 *       503:
 *         description: El precio nacional de mercado todavía no está disponible (por ejemplo, si el cron de precio de mercado nunca corrió)
 */

/**
 * @swagger
 * /dashboard/grafico:
 *   get:
 *     summary: Obtener datos para gráfico de producción
 *     description: Devuelve datos agregados por mes para los últimos 6 meses más el mes actual, filtrados por producto y métrica.
 *     tags: [Dashboard]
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
 *         description: ID del establecimiento sobre el que se consulta.
 *       - in: query
 *         name: producto
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/Categoria'
 *         description: Categoría del producto a analizar
 *         example: quesos
 *       - in: query
 *         name: metrica
 *         required: true
 *         schema:
 *           type: string
 *           enum: [cantidad, mermas, costos]
 *         description: Métrica a calcular en el gráfico
 *         example: cantidad
 *     responses:
 *       200:
 *         description: Datos del gráfico obtenidos correctamente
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
 *                   example: "Resumen de los ultimos 6 meses"
 *                 data:
 *                   type: object
 *                   properties:
 *                     resultado:
 *                       type: array
 *                       description: Lista de meses con el valor agregado de la métrica
 *                       items:
 *                         type: object
 *                         properties:
 *                           mes:
 *                             type: string
 *                             example: "Marzo"
 *                           anio:
 *                             type: integer
 *                             example: 2026
 *                           valor:
 *                             type: number
 *                             example: 1730
 *                     Lote:
 *                       type: boolean
 *                       description: Indica si existen lotes en el período consultado
 *                       example: true
 *       400:
 *         description: Parámetros inválidos o faltantes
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
 *                   example: "Producto o métrica no válidos"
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
 *                   example: "Usuario no autenticado"
 *                 data:
 *                   type: object
 *                   nullable: true
 */


/**
 * @swagger
 * /dashboard/costos-generales:
 *   get:
 *     summary: Obtener datos para el gráfico de costos generales
 *     description: >
 *       Devuelve los costos generales del establecimiento agrupados por
 *       categoría y período. Permite consultar los últimos 7 días, el mes
 *       actual o los 6 meses completos anteriores. No incluye costos directos.
 *     tags: [Dashboard]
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
 *         description: ID del establecimiento sobre el que se consulta.
 *       - in: query
 *         name: periodo
 *         required: false
 *         schema:
 *           type: string
 *           enum: [7dias, 1mes, 6meses]
 *           default: 6meses
 *         description: >
 *           Período de consulta. 7dias corresponde a los últimos 7 días;
 *           1mes corresponde al mes calendario actual; 6meses corresponde
 *           a los 6 meses calendario completos anteriores, sin incluir
 *           el mes actual.
 *         example: 6meses
 *     responses:
 *       200:
 *         description: Gráfico de costos generales obtenido correctamente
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
 *                   example: "Gráfico de costos generales obtenido correctamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     periodo:
 *                       type: string
 *                       enum: [7dias, 1mes, 6meses]
 *                       example: 6meses
 *                     inicioPeriodo:
 *                       type: string
 *                       format: date-time
 *                       description: Inicio del período consultado.
 *                     finPeriodo:
 *                       type: string
 *                       format: date-time
 *                       description: Fin del período consultado.
 *                     categorias:
 *                       type: array
 *                       description: Categorías de costos generales encontradas en el período.
 *                       items:
 *                         type: string
 *                       example: ["alimentacion", "mantenimiento"]
 *                     datos:
 *                       type: array
 *                       description: Valores agrupados por período. Cada categoría se representa como una propiedad numérica del objeto.
 *                       items:
 *                         type: object
 *                         properties:
 *                           periodo:
 *                             type: string
 *                             description: Etiqueta visible del período.
 *                             example: "Agosto"
 *                           clave:
 *                             type: string
 *                             description: Clave identificadora del período.
 *                             example: "2026-08"
 *                           anio:
 *                             type: integer
 *                             example: 2026
 *                           total:
 *                             type: number
 *                             description: Suma de los costos generales del período.
 *                             example: 250000
 *                         additionalProperties:
 *                           type: number
 *                           description: Importe de una categoría de costo general.
 *       400:
 *         description: Parámetros inválidos o no se pudo determinar el establecimiento.
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Usuario sin permisos para consultar el establecimiento
 */