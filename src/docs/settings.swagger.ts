/**
 * @swagger
 * tags:
 *   - name: Configuración
 *     description: Operaciones administrativas sobre el establecimiento y los movimientos de animales
 */

/**
 * @swagger
 * /conf/establecimiento:
 *   patch:
 *     summary: Actualizar el establecimiento
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: Actualiza nombre, ubicación y parámetros de ordeñe. El usuario y establecimiento se obtienen del contexto autenticado.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idEst, nombre, tipo_ordenie, ordenie_dia, promLitros, ubicacion]
 *             properties:
 *               idEst: { type: string, format: uuid }
 *               nombre: { type: string, maxLength: 50, example: Tambo La Esperanza }
 *               tipo_ordenie: { type: string, enum: [balde, linea, espina_de_pescado, rotativo, manual, otro] }
 *               ordenie_dia: { type: integer, minimum: 1, maximum: 3, example: 2 }
 *               promLitros: { type: number, minimum: 0, exclusiveMinimum: true, example: 24.5 }
 *               ubicacion:
 *                 type: object
 *                 required: [provincia, localidad]
 *                 properties:
 *                   provincia: { type: string, minLength: 2, maxLength: 100 }
 *                   localidad: { type: string, minLength: 2, maxLength: 100 }
 *     responses:
 *       200: { description: "Información del establecimiento actualizada correctamente" }
 *       400: { description: "Datos inválidos o establecimiento no encontrado" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * /conf/animal:
 *   post:
 *     summary: Registrar ingreso de animales
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: En RODEO/RODEO_UNICO incrementa el rodeo y sus razas. En INDIVIDUAL crea animales nuevos. El tipo de seguimiento debe coincidir con la configuración del establecimiento.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [tipoSeguimiento, tipo, motivo, destino, razas]
 *                 properties:
 *                   tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO] }
 *                   tipo: { type: string, enum: [INGRESO] }
 *                   motivo: { type: string, enum: [INGRESO_COMPRA, INGRESO_NACIMIENTO] }
 *                   destino: { type: string, format: uuid, description: ID del rodeo destino }
 *                   observacion: { type: string, maxLength: 255 }
 *                   razas:
 *                     type: array
 *                     minItems: 1
 *                     items:
 *                       type: object
 *                       required: [raza, cantVacas]
 *                       properties:
 *                         raza: { type: string, enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS] }
 *                         cantVacas: { type: integer, minimum: 1 }
 *               - type: object
 *                 required: [tipoSeguimiento, tipo, motivo, animales]
 *                 properties:
 *                   tipoSeguimiento: { type: string, enum: [INDIVIDUAL] }
 *                   tipo: { type: string, enum: [INGRESO] }
 *                   motivo: { type: string, enum: [INGRESO_COMPRA, INGRESO_NACIMIENTO] }
 *                   observacion: { type: string, maxLength: 255 }
 *                   animales:
 *                     type: array
 *                     minItems: 1
 *                     items:
 *                       $ref: '#/components/schemas/AnimalAlta'
 *     responses:
 *       200: { description: "Alta de animales realizada correctamente" }
 *       400: { description: "Body inválido, seguimiento incompatible o límite individual excedido" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 *       404: { description: "Configuración o rodeo no encontrado" }
 */

/**
 * @swagger
 * /conf/animal:
 *   delete:
 *     summary: Registrar egreso de animales
 *     tags: [Configuración]
 *     description: En RODEO/RODEO_UNICO descuenta vacas de una raza del rodeo. En INDIVIDUAL da de baja un animal (queda inactivo, no se borra).
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [tipoSeguimiento, tipo, motivo, origen, raza]
 *                 properties:
 *                   tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO] }
 *                   tipo: { type: string, enum: [EGRESO] }
 *                   motivo: { type: string, enum: [EGRESO_VENTA, EGRESO_DESCARTE, EGRESO_MUERTE] }
 *                   origen: { type: string, format: uuid, description: ID del rodeo origen }
 *                   raza:
 *                     type: object
 *                     required: [idRaza, raza, cantVacas]
 *                     description: Raza del rodeo de la que se dan de baja animales
 *                     properties:
 *                       idRaza: { type: string, format: uuid }
 *                       raza: { type: string, enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS] }
 *                       cantVacas: { type: integer, minimum: 1, description: "Cantidad a dar de baja" }
 *                   observacion: { type: string, maxLength: 255 }
 *               - type: object
 *                 required: [tipoSeguimiento, tipo, motivo, animal]
 *                 properties:
 *                   tipoSeguimiento: { type: string, enum: [INDIVIDUAL] }
 *                   tipo: { type: string, enum: [EGRESO] }
 *                   motivo: { type: string, enum: [EGRESO_VENTA, EGRESO_DESCARTE, EGRESO_MUERTE] }
 *                   animal: { type: string, format: uuid, description: "ID del animal a dar de baja (de a uno)" }
 *                   observacion: { type: string, maxLength: 255 }
 *     responses:
 *       200: { description: "Baja de animales realizada correctamente" }
 *       400: { description: "Body inválido o cantidad superior a la disponible" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 *       404: { description: "Configuración, rodeo o animal no encontrado" }
 */

/**
 * @swagger
 * /conf/animal/listar:
 *   get:
 *     summary: Listar animales activos
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     description: Disponible únicamente cuando el establecimiento usa seguimiento INDIVIDUAL. Incluye filtros, paginación, DEL y litros promedio por animal (litros_promedio).
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *       - { in: query, name: codigo, schema: { type: string } }
 *       - { in: query, name: nombre, schema: { type: string } }
 *       - { in: query, name: estado, schema: { type: string, enum: [MASTITIS, PREPARTO, SANO, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL, TRATAMIENTO] } }
 *       - { in: query, name: orden, schema: { type: string, enum: [asc, desc], default: asc } }
 *       - { in: query, name: page, schema: { type: integer, minimum: 1, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, minimum: 1, maximum: 100, default: 10 } }
 *     responses:
 *       200: { description: "Animales obtenidos correctamente" }
 *       400: { description: "Filtros inválidos, seguimiento no individual o establecimiento no determinado" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * /conf/movimiento:
 *   get:
 *     summary: Obtener movimientos de animales
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: Devuelve los movimientos de la configuración actual, con usuario y detalle de animales. No recibe parámetros.
 *     responses:
 *       200: { description: "Movimientos obtenidos correctamente" }
 *       400: { description: "Establecimiento no determinado" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 *       404: { description: "Establecimiento no encontrado" }
 */

/**
 * @swagger
 * /conf/animal:
 *   patch:
 *     summary: Actualizar datos de un animal
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     description: Disponible únicamente con seguimiento INDIVIDUAL. El controlador recibe todos los datos mediante query parameters. Ojo, hoy fechaNacimiento y fechaParto no se pueden enviar, porque el schema espera un Date y por query siempre llega texto (da 400).
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *       - { in: query, name: id, required: true, schema: { type: string, format: uuid } }
 *       - { in: query, name: codigo, schema: { type: string }, description: Debe enviarse codigo o nombre }
 *       - { in: query, name: nombre, schema: { type: string }, description: Debe enviarse codigo o nombre }
 *       - { in: query, name: observacion, schema: { type: string } }
 *       - { in: query, name: fechaNacimiento, schema: { type: string, format: date-time } }
 *       - { in: query, name: fechaParto, schema: { type: string, format: date-time } }
 *     responses:
 *       200: { description: "Animal actualizado correctamente" }
 *       400: { description: "Parámetros inválidos, seguimiento no individual o animal inexistente" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * /conf/animal/transferir:
 *   post:
 *     summary: Transferir animales
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: Para RODEO/RODEO_UNICO mueve una raza y cantidad entre rodeos. Para INDIVIDUAL cambia la categoría del animal y su estado según la causa. La causa tiene que corresponder al motivo (TRANSFERENCIA_SANITARIA con MASTITIS, PROBLEMA_PODAL, PROBLEMA_UTERINO o ENFERMEDAD_GENERAL; TRANSFERENCIA_CICLO_PRODUCTIVO con SECADA_PROGRAMADA, PARTO o ABORTO; TRANSFERENCIA_RECUPERACION con ALTA_MEDICA). El campo retorno es obligatorio, aunque puede ir en null.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [tipo, motivo, causa, retorno, tipoSeguimiento, origen, destino, animal]
 *                 properties:
 *                   tipo: { type: string, enum: [TRANSFERENCIA] }
 *                   motivo: { type: string, enum: [TRANSFERENCIA_SANITARIA, TRANSFERENCIA_CICLO_PRODUCTIVO, TRANSFERENCIA_RECUPERACION] }
 *                   causa: { type: string, enum: [MASTITIS, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL, SECADA_PROGRAMADA, PARTO, ABORTO, ALTA_MEDICA] }
 *                   retorno: { type: string, format: date-time, nullable: true }
 *                   observacion: { type: string, maxLength: 255 }
 *                   tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO] }
 *                   origen: { type: string, format: uuid }
 *                   destino: { type: string, format: uuid }
 *                   animal:
 *                     type: object
 *                     required: [raza, cantVacas]
 *                     properties:
 *                       raza: { type: string, format: uuid }
 *                       cantVacas: { type: integer, minimum: 1 }
 *               - type: object
 *                 required: [tipo, motivo, causa, retorno, tipoSeguimiento, origen, destino, animal]
 *                 properties:
 *                   tipo: { type: string, enum: [TRANSFERENCIA] }
 *                   motivo: { type: string, enum: [TRANSFERENCIA_SANITARIA, TRANSFERENCIA_CICLO_PRODUCTIVO, TRANSFERENCIA_RECUPERACION] }
 *                   causa: { type: string, enum: [MASTITIS, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL, SECADA_PROGRAMADA, PARTO, ABORTO, ALTA_MEDICA] }
 *                   retorno: { type: string, format: date-time, nullable: true }
 *                   observacion: { type: string, maxLength: 255 }
 *                   tipoSeguimiento: { type: string, enum: [INDIVIDUAL] }
 *                   origen: { type: string, enum: [ORDENE, SECAS], description: "Tiene que coincidir con la categoría actual del animal" }
 *                   destino: { type: string, enum: [ORDENE, SECAS] }
 *                   animal:
 *                     type: object
 *                     required: [id, categoria]
 *                     properties:
 *                       id: { type: string, format: uuid }
 *                       categoria: { type: string, enum: [ORDENE, SECAS], description: "Categoría actual del animal" }
 *     responses:
 *       200: { description: "Transferencia de animal realizada correctamente" }
 *       400: { description: "Body inválido, causa incompatible, origen/destino iguales o seguimiento incompatible" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 *       404: { description: "Configuración, rodeo, raza o animal no encontrado" }
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     OpcionLabel:
 *       type: object
 *       description: Opción para un select, con texto legible y valor del enum
 *       properties:
 *         label: { type: string, example: Holando Argentino }
 *         value: { type: string, example: HOLANDO_ARGENTINO }
 *     RodeoConRazasFormData:
 *       type: object
 *       properties:
 *         idRodeo: { type: string, format: uuid }
 *         TipoRodeo: { $ref: '#/components/schemas/OpcionLabel' }
 *         cantVacas: { type: integer, example: 120 }
 *         razas:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               idRaza: { type: string, format: uuid }
 *               cantVacas: { type: integer, example: 80 }
 *               nombre: { $ref: '#/components/schemas/OpcionLabel' }
 */

/**
 * @swagger
 * /conf/animal/alta/form-data:
 *   get:
 *     summary: Datos para el formulario de alta de animales
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: "Devuelve las opciones para armar el formulario de ingreso según el tipo de seguimiento. Siempre trae tipoMovimiento (INGRESO), motivos y tipoSeguimiento. En RODEO/RODEO_UNICO agrega rodeos (idRodeo y TipoRodeo) y todas las razas; en INDIVIDUAL agrega EstadoSanitarios, Categorias y razas. Todas las opciones vienen como { label, value }."
 *     responses:
 *       200:
 *         description: Información de formulario obtenida (el mensaje dice "obteniada")
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Información de formulario obteniada correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     tipoMovimiento: { type: string, example: INGRESO }
 *                     motivos: { type: array, items: { $ref: '#/components/schemas/OpcionLabel' } }
 *                     tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO, INDIVIDUAL] }
 *                     rodeos:
 *                       type: array
 *                       description: Solo en RODEO/RODEO_UNICO
 *                       items:
 *                         type: object
 *                         properties:
 *                           idRodeo: { type: string, format: uuid }
 *                           TipoRodeo: { $ref: '#/components/schemas/OpcionLabel' }
 *                     razas: { type: array, items: { $ref: '#/components/schemas/OpcionLabel' } }
 *                     EstadoSanitarios: { type: array, description: Solo en INDIVIDUAL, items: { $ref: '#/components/schemas/OpcionLabel' } }
 *                     Categorias: { type: array, description: Solo en INDIVIDUAL, items: { $ref: '#/components/schemas/OpcionLabel' } }
 *                 success: { type: boolean, example: true }
 *       400: { description: "Faltan los headers o tipo de seguimiento inválido" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * /conf/animal/baja/form-data:
 *   get:
 *     summary: Datos para el formulario de baja de animales
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: "Siempre trae tipoMovimiento (EGRESO), motivos y tipoSeguimiento. En RODEO/RODEO_UNICO agrega los rodeos con sus razas y cantidades; en INDIVIDUAL agrega los animales activos."
 *     responses:
 *       200:
 *         description: Información de formulario obtenida
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Información de formulario obteniada correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     tipoMovimiento: { type: string, example: EGRESO }
 *                     motivos: { type: array, items: { $ref: '#/components/schemas/OpcionLabel' } }
 *                     tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO, INDIVIDUAL] }
 *                     rodeos: { type: array, description: Solo en RODEO/RODEO_UNICO, items: { $ref: '#/components/schemas/RodeoConRazasFormData' } }
 *                     animales:
 *                       type: array
 *                       description: Solo en INDIVIDUAL
 *                       items:
 *                         type: object
 *                         properties:
 *                           idAnimal: { type: string, format: uuid }
 *                           nombre: { type: string, nullable: true }
 *                           codigo: { type: string, nullable: true }
 *                           raza: { $ref: '#/components/schemas/OpcionLabel' }
 *                 success: { type: boolean, example: true }
 *       400: { description: "Faltan los headers o tipo de seguimiento inválido" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * /conf/animal/transferir/form-data:
 *   get:
 *     summary: Datos para el formulario de transferencia de animales
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: "Siempre trae tipoMovimiento (TRANSFERENCIA), motivos, causas (qué causas admite cada motivo) y tipoSeguimiento. En RODEO/RODEO_UNICO agrega los rodeos con sus razas; en INDIVIDUAL agrega los animales activos con su categoría."
 *     responses:
 *       200:
 *         description: Información de formulario obtenida
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Información de formulario obteniada correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     tipoMovimiento: { type: string, example: TRANSFERENCIA }
 *                     motivos: { type: array, items: { $ref: '#/components/schemas/OpcionLabel' } }
 *                     causas:
 *                       type: object
 *                       description: Causas permitidas por motivo
 *                       additionalProperties: { type: array, items: { type: string } }
 *                       example:
 *                         TRANSFERENCIA_SANITARIA: [MASTITIS, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL]
 *                         TRANSFERENCIA_CICLO_PRODUCTIVO: [SECADA_PROGRAMADA, PARTO, ABORTO]
 *                         TRANSFERENCIA_RECUPERACION: [ALTA_MEDICA]
 *                     tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO, INDIVIDUAL] }
 *                     rodeos: { type: array, description: Solo en RODEO/RODEO_UNICO, items: { $ref: '#/components/schemas/RodeoConRazasFormData' } }
 *                     animales:
 *                       type: array
 *                       description: Solo en INDIVIDUAL
 *                       items:
 *                         type: object
 *                         properties:
 *                           idAnimal: { type: string, format: uuid }
 *                           nombre: { type: string, nullable: true }
 *                           codigo: { type: string, nullable: true }
 *                           raza: { $ref: '#/components/schemas/OpcionLabel' }
 *                           categoria: { $ref: '#/components/schemas/OpcionLabel' }
 *                 success: { type: boolean, example: true }
 *       400: { description: "Faltan los headers o tipo de seguimiento inválido" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * /conf/info/catalogo:
 *   get:
 *     summary: Catálogo del establecimiento
 *     tags: [Configuración]
 *     security: [{ cookieAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/HeaderOrganizacion'
 *       - $ref: '#/components/parameters/HeaderEstablecimiento'
 *     description: "En RODEO/RODEO_UNICO devuelve los rodeos con sus razas (mismo formato que GET /establecimiento/rodeos/get). En INDIVIDUAL devuelve todos los animales activos."
 *     responses:
 *       200:
 *         description: Información del catálogo obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: Información del catálogo obtenida correctamente }
 *                 data:
 *                   type: object
 *                   properties:
 *                     tipoSeguimiento: { type: string, enum: [RODEO, RODEO_UNICO, INDIVIDUAL] }
 *                     rodeos:
 *                       type: array
 *                       description: Solo en RODEO/RODEO_UNICO
 *                       items:
 *                         type: object
 *                         properties:
 *                           idRodeo: { type: string, format: uuid }
 *                           label: { type: string, example: Rodeo Alta Producción }
 *                           value: { type: string, example: ALTA_PRODUCCION }
 *                           costoRacion: { type: string, example: "150.5" }
 *                           cantVacas: { type: integer }
 *                           razas:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 idRaza: { type: string, format: uuid }
 *                                 nombre: { type: string, example: Holando Argentino }
 *                                 value: { type: string, example: HOLANDO_ARGENTINO }
 *                                 cantVacas: { type: integer }
 *                     animales:
 *                       type: array
 *                       description: Solo en INDIVIDUAL
 *                       items:
 *                         type: object
 *                         properties:
 *                           idAnimal: { type: string, format: uuid }
 *                           codigo: { type: string, nullable: true }
 *                           nombre: { type: string, nullable: true }
 *                           categoria: { type: string, example: ORDENE }
 *                           estado: { type: string, example: SANO }
 *                           fechaNacimiento: { type: string, format: date-time, nullable: true }
 *                           raza: { type: string, description: Nombre legible de la raza, example: Holando Argentino }
 *                           value: { type: string, example: HOLANDO_ARGENTINO }
 *                 success: { type: boolean, example: true }
 *       400: { description: "Faltan los headers o tipo de seguimiento inválido" }
 *       401: { description: "Usuario no autenticado" }
 *       403: { description: "Establecimiento no autorizado" }
 */

/**
 * @swagger
 * components:
 *   parameters:
 *     HeaderOrganizacion:
 *       in: header
 *       name: x-organizacion-id
 *       required: true
 *       schema: { type: string, format: uuid }
 *     HeaderEstablecimiento:
 *       in: header
 *       name: x-establecimiento-id
 *       required: true
 *       schema: { type: string, format: uuid }
 *   schemas:
 *     AnimalAlta:
 *       type: object
 *       required: [categoria, estado, raza]
 *       properties:
 *         codigo: { type: string, nullable: true }
 *         nombre: { type: string, nullable: true }
 *         categoria: { type: string, enum: [ORDENE, SECAS] }
 *         estado: { type: string, enum: [MASTITIS, PREPARTO, SANO, PROBLEMA_PODAL, PROBLEMA_UTERINO, ENFERMEDAD_GENERAL, TRATAMIENTO] }
 *         fechaNacimiento: { type: string, format: date-time, nullable: true }
 *         observacion: { type: string, nullable: true }
 *         fechaParto: { type: string, format: date-time, nullable: true }
 *         raza: { type: string, enum: [HOLANDO_ARGENTINO, JERSEY, PARDO_SUIZO, GIR_LECHERO, HOLANDO_JERSEY_CRUZA, AYRSHIRE, NORMANDO, BROWN_SWISS, MONTBELIARDE, SIMMENTAL_LECHERO, OTRAS] }
 */