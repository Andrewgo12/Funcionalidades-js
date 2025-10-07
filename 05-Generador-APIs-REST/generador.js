const fs = require('fs');
const path = require('path');
const Joi = require('joi');

/**
 * Clase GeneradorAPI - Genera APIs REST automáticamente con CRUD completo
 * Incluye validaciones, documentación Swagger y manejo de errores
 */
class GeneradorAPI {
    constructor() {
        this.apis = new Map();
        this.esquemas = new Map();
        this.directorioAPIs = path.join(__dirname, 'apis_generadas');
        this.logFile = path.join(__dirname, 'generador.log');
        
        this.inicializar();
        this.log('INFO', 'GeneradorAPI inicializado');
    }

    /**
     * Inicializa directorios necesarios
     */
    inicializar() {
        try {
            if (!fs.existsSync(this.directorioAPIs)) {
                fs.mkdirSync(this.directorioAPIs, { recursive: true });
            }
        } catch (error) {
            this.log('ERROR', `Error en inicialización: ${error.message}`);
            throw error;
        }
    }

    /**
     * Crea una nueva API REST con CRUD completo
     * @param {string} nombre - Nombre de la API
     * @param {Object} configuracion - Configuración de la API
     * @returns {Object} Resultado de la creación
     */
    crearAPI(nombre, configuracion) {
        try {
            // Validaciones
            if (!nombre || typeof nombre !== 'string') {
                throw new Error('El nombre de la API debe ser una cadena válida');
            }
            if (!configuracion || typeof configuracion !== 'object') {
                throw new Error('La configuración debe ser un objeto válido');
            }

            const nombreLimpio = this.limpiarNombre(nombre);
            
            if (this.apis.has(nombreLimpio)) {
                throw new Error(`La API '${nombreLimpio}' ya existe`);
            }

            // Configuración por defecto
            const config = {
                descripcion: configuracion.descripcion || `API REST para ${nombre}`,
                version: configuracion.version || '1.0.0',
                campos: configuracion.campos || {},
                validaciones: configuracion.validaciones || {},
                middleware: configuracion.middleware || [],
                autenticacion: configuracion.autenticacion || false,
                paginacion: configuracion.paginacion !== false,
                filtros: configuracion.filtros !== false,
                ordenamiento: configuracion.ordenamiento !== false,
                ...configuracion
            };

            // Generar esquema de validación
            const esquema = this.generarEsquema(config.campos, config.validaciones);
            this.esquemas.set(nombreLimpio, esquema);

            // Crear estructura de la API
            const api = {
                nombre: nombreLimpio,
                configuracion: config,
                datos: [],
                contadorId: 1,
                fechaCreacion: new Date().toISOString(),
                rutas: this.generarRutas(nombreLimpio, config),
                documentacion: this.generarDocumentacion(nombreLimpio, config)
            };

            this.apis.set(nombreLimpio, api);
            
            // Guardar API en archivo
            this.guardarAPI(nombreLimpio, api);
            
            this.log('INFO', `API '${nombreLimpio}' creada exitosamente`);
            return { 
                exito: true, 
                api: nombreLimpio,
                rutas: api.rutas,
                mensaje: `API '${nombreLimpio}' creada con ${Object.keys(api.rutas).length} endpoints`
            };

        } catch (error) {
            this.log('ERROR', `Error al crear API: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Genera esquema de validación con Joi
     * @param {Object} campos - Definición de campos
     * @param {Object} validaciones - Validaciones adicionales
     * @returns {Object} Esquema Joi
     */
    generarEsquema(campos, validaciones) {
        const esquema = {};
        
        Object.entries(campos).forEach(([campo, definicion]) => {
            let validador;
            
            switch (definicion.tipo) {
                case 'string':
                    validador = Joi.string();
                    if (definicion.minimo) validador = validador.min(definicion.minimo);
                    if (definicion.maximo) validador = validador.max(definicion.maximo);
                    if (definicion.patron) validador = validador.pattern(new RegExp(definicion.patron));
                    break;
                    
                case 'number':
                    validador = Joi.number();
                    if (definicion.minimo !== undefined) validador = validador.min(definicion.minimo);
                    if (definicion.maximo !== undefined) validador = validador.max(definicion.maximo);
                    if (definicion.entero) validador = validador.integer();
                    break;
                    
                case 'boolean':
                    validador = Joi.boolean();
                    break;
                    
                case 'date':
                    validador = Joi.date();
                    break;
                    
                case 'email':
                    validador = Joi.string().email();
                    break;
                    
                case 'array':
                    validador = Joi.array();
                    if (definicion.items) {
                        validador = validador.items(this.generarEsquema({ item: definicion.items }, {}).item);
                    }
                    break;
                    
                default:
                    validador = Joi.any();
            }
            
            if (definicion.requerido) {
                validador = validador.required();
            }
            
            if (definicion.defecto !== undefined) {
                validador = validador.default(definicion.defecto);
            }
            
            esquema[campo] = validador;
        });
        
        // Aplicar validaciones adicionales
        Object.entries(validaciones).forEach(([campo, reglas]) => {
            if (esquema[campo]) {
                reglas.forEach(regla => {
                    esquema[campo] = esquema[campo][regla.metodo](...(regla.parametros || []));
                });
            }
        });
        
        return Joi.object(esquema);
    }

    /**
     * Genera rutas CRUD para la API
     * @param {string} nombre - Nombre de la API
     * @param {Object} config - Configuración
     * @returns {Object} Definición de rutas
     */
    generarRutas(nombre, config) {
        const rutaBase = `/${nombre}`;
        
        return {
            // GET /{recurso} - Listar todos
            listar: {
                metodo: 'GET',
                ruta: rutaBase,
                descripcion: `Obtener todos los ${nombre}`,
                parametros: config.paginacion ? ['page', 'limit'] : [],
                filtros: config.filtros ? Object.keys(config.campos) : [],
                ordenamiento: config.ordenamiento ? ['sort', 'order'] : []
            },
            
            // GET /{recurso}/{id} - Obtener por ID
            obtener: {
                metodo: 'GET',
                ruta: `${rutaBase}/:id`,
                descripcion: `Obtener ${nombre} por ID`,
                parametros: ['id']
            },
            
            // POST /{recurso} - Crear nuevo
            crear: {
                metodo: 'POST',
                ruta: rutaBase,
                descripcion: `Crear nuevo ${nombre}`,
                cuerpo: config.campos,
                validacion: true
            },
            
            // PUT /{recurso}/{id} - Actualizar completo
            actualizar: {
                metodo: 'PUT',
                ruta: `${rutaBase}/:id`,
                descripcion: `Actualizar ${nombre} completo`,
                parametros: ['id'],
                cuerpo: config.campos,
                validacion: true
            },
            
            // PATCH /{recurso}/{id} - Actualizar parcial
            actualizarParcial: {
                metodo: 'PATCH',
                ruta: `${rutaBase}/:id`,
                descripcion: `Actualizar ${nombre} parcialmente`,
                parametros: ['id'],
                cuerpo: config.campos,
                validacion: 'parcial'
            },
            
            // DELETE /{recurso}/{id} - Eliminar
            eliminar: {
                metodo: 'DELETE',
                ruta: `${rutaBase}/:id`,
                descripcion: `Eliminar ${nombre}`,
                parametros: ['id']
            }
        };
    }

    /**
     * Genera documentación Swagger
     * @param {string} nombre - Nombre de la API
     * @param {Object} config - Configuración
     * @returns {Object} Documentación Swagger
     */
    generarDocumentacion(nombre, config) {
        const esquemaSwagger = {
            type: 'object',
            properties: {},
            required: []
        };
        
        Object.entries(config.campos).forEach(([campo, definicion]) => {
            esquemaSwagger.properties[campo] = {
                type: this.mapearTipoSwagger(definicion.tipo),
                description: definicion.descripcion || `Campo ${campo}`
            };
            
            if (definicion.requerido) {
                esquemaSwagger.required.push(campo);
            }
            
            if (definicion.ejemplo !== undefined) {
                esquemaSwagger.properties[campo].example = definicion.ejemplo;
            }
        });
        
        return {
            openapi: '3.0.0',
            info: {
                title: `API ${nombre}`,
                description: config.descripcion,
                version: config.version
            },
            paths: this.generarPathsSwagger(nombre, config),
            components: {
                schemas: {
                    [nombre]: esquemaSwagger,
                    [`${nombre}Response`]: {
                        type: 'object',
                        properties: {
                            exito: { type: 'boolean' },
                            datos: { $ref: `#/components/schemas/${nombre}` },
                            mensaje: { type: 'string' },
                            timestamp: { type: 'string', format: 'date-time' }
                        }
                    },
                    Error: {
                        type: 'object',
                        properties: {
                            exito: { type: 'boolean', example: false },
                            error: { type: 'string' },
                            codigo: { type: 'string' },
                            timestamp: { type: 'string', format: 'date-time' }
                        }
                    }
                }
            }
        };
    }

    /**
     * Genera paths para Swagger
     * @param {string} nombre - Nombre de la API
     * @param {Object} config - Configuración
     * @returns {Object} Paths de Swagger
     */
    generarPathsSwagger(nombre, config) {
        const rutaBase = `/${nombre}`;
        const paths = {};
        
        // GET /{recurso}
        paths[rutaBase] = {
            get: {
                summary: `Listar ${nombre}`,
                description: `Obtiene una lista de todos los ${nombre}`,
                parameters: [
                    ...(config.paginacion ? [
                        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
                        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } }
                    ] : []),
                    ...(config.filtros ? Object.keys(config.campos).map(campo => ({
                        name: campo,
                        in: 'query',
                        schema: { type: 'string' },
                        description: `Filtrar por ${campo}`
                    })) : [])
                ],
                responses: {
                    200: {
                        description: 'Lista obtenida exitosamente',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        exito: { type: 'boolean' },
                                        datos: {
                                            type: 'array',
                                            items: { $ref: `#/components/schemas/${nombre}` }
                                        },
                                        total: { type: 'integer' },
                                        pagina: { type: 'integer' },
                                        limite: { type: 'integer' }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                summary: `Crear ${nombre}`,
                description: `Crea un nuevo ${nombre}`,
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: `#/components/schemas/${nombre}` }
                        }
                    }
                },
                responses: {
                    201: {
                        description: 'Creado exitosamente',
                        content: {
                            'application/json': {
                                schema: { $ref: `#/components/schemas/${nombre}Response` }
                            }
                        }
                    },
                    400: {
                        description: 'Datos inválidos',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/Error' }
                            }
                        }
                    }
                }
            }
        };
        
        // GET, PUT, PATCH, DELETE /{recurso}/{id}
        paths[`${rutaBase}/{id}`] = {
            get: {
                summary: `Obtener ${nombre} por ID`,
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                responses: {
                    200: {
                        description: 'Obtenido exitosamente',
                        content: {
                            'application/json': {
                                schema: { $ref: `#/components/schemas/${nombre}Response` }
                            }
                        }
                    },
                    404: {
                        description: 'No encontrado',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/Error' }
                            }
                        }
                    }
                }
            },
            put: {
                summary: `Actualizar ${nombre}`,
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: `#/components/schemas/${nombre}` }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Actualizado exitosamente',
                        content: {
                            'application/json': {
                                schema: { $ref: `#/components/schemas/${nombre}Response` }
                            }
                        }
                    }
                }
            },
            patch: {
                summary: `Actualizar ${nombre} parcialmente`,
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: `#/components/schemas/${nombre}` }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Actualizado exitosamente',
                        content: {
                            'application/json': {
                                schema: { $ref: `#/components/schemas/${nombre}Response` }
                            }
                        }
                    }
                }
            },
            delete: {
                summary: `Eliminar ${nombre}`,
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                responses: {
                    200: {
                        description: 'Eliminado exitosamente',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        exito: { type: 'boolean' },
                                        mensaje: { type: 'string' }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        };
        
        return paths;
    }

    /**
     * Ejecuta operación CRUD en una API
     * @param {string} api - Nombre de la API
     * @param {string} operacion - Tipo de operación
     * @param {Object} parametros - Parámetros de la operación
     * @returns {Object} Resultado de la operación
     */
    ejecutarOperacion(api, operacion, parametros = {}) {
        try {
            if (!this.apis.has(api)) {
                throw new Error(`La API '${api}' no existe`);
            }

            const apiData = this.apis.get(api);
            const esquema = this.esquemas.get(api);

            switch (operacion) {
                case 'listar':
                    return this.listar(apiData, parametros);
                case 'obtener':
                    return this.obtener(apiData, parametros);
                case 'crear':
                    return this.crear(apiData, esquema, parametros);
                case 'actualizar':
                    return this.actualizar(apiData, esquema, parametros);
                case 'actualizarParcial':
                    return this.actualizarParcial(apiData, esquema, parametros);
                case 'eliminar':
                    return this.eliminar(apiData, parametros);
                default:
                    throw new Error(`Operación '${operacion}' no soportada`);
            }

        } catch (error) {
            this.log('ERROR', `Error en operación ${operacion}: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Listar registros con paginación y filtros
     */
    listar(apiData, parametros) {
        let datos = [...apiData.datos];
        
        // Aplicar filtros
        if (parametros.filtros) {
            Object.entries(parametros.filtros).forEach(([campo, valor]) => {
                datos = datos.filter(item => 
                    item[campo] && item[campo].toString().toLowerCase().includes(valor.toLowerCase())
                );
            });
        }
        
        // Aplicar ordenamiento
        if (parametros.sort) {
            const orden = parametros.order === 'desc' ? -1 : 1;
            datos.sort((a, b) => {
                if (a[parametros.sort] < b[parametros.sort]) return -1 * orden;
                if (a[parametros.sort] > b[parametros.sort]) return 1 * orden;
                return 0;
            });
        }
        
        const total = datos.length;
        
        // Aplicar paginación
        if (apiData.configuracion.paginacion) {
            const pagina = parseInt(parametros.page) || 1;
            const limite = parseInt(parametros.limit) || 10;
            const inicio = (pagina - 1) * limite;
            
            datos = datos.slice(inicio, inicio + limite);
            
            return {
                exito: true,
                datos,
                total,
                pagina,
                limite,
                totalPaginas: Math.ceil(total / limite),
                timestamp: new Date().toISOString()
            };
        }
        
        return {
            exito: true,
            datos,
            total,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Obtener registro por ID
     */
    obtener(apiData, parametros) {
        const { id } = parametros;
        const registro = apiData.datos.find(item => item.id === id);
        
        if (!registro) {
            return { exito: false, error: 'Registro no encontrado', codigo: 'NOT_FOUND' };
        }
        
        return {
            exito: true,
            datos: registro,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Crear nuevo registro
     */
    crear(apiData, esquema, parametros) {
        const { error, value } = esquema.validate(parametros.datos);
        
        if (error) {
            return { 
                exito: false, 
                error: 'Datos inválidos', 
                detalles: error.details.map(d => d.message),
                codigo: 'VALIDATION_ERROR'
            };
        }
        
        const nuevoRegistro = {
            id: apiData.contadorId.toString(),
            ...value,
            fechaCreacion: new Date().toISOString(),
            fechaActualizacion: new Date().toISOString()
        };
        
        apiData.datos.push(nuevoRegistro);
        apiData.contadorId++;
        
        this.guardarAPI(apiData.nombre, apiData);
        
        return {
            exito: true,
            datos: nuevoRegistro,
            mensaje: 'Registro creado exitosamente',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Actualizar registro completo
     */
    actualizar(apiData, esquema, parametros) {
        const { id, datos } = parametros;
        const indice = apiData.datos.findIndex(item => item.id === id);
        
        if (indice === -1) {
            return { exito: false, error: 'Registro no encontrado', codigo: 'NOT_FOUND' };
        }
        
        const { error, value } = esquema.validate(datos);
        
        if (error) {
            return { 
                exito: false, 
                error: 'Datos inválidos', 
                detalles: error.details.map(d => d.message),
                codigo: 'VALIDATION_ERROR'
            };
        }
        
        const registroOriginal = apiData.datos[indice];
        apiData.datos[indice] = {
            ...value,
            id: registroOriginal.id,
            fechaCreacion: registroOriginal.fechaCreacion,
            fechaActualizacion: new Date().toISOString()
        };
        
        this.guardarAPI(apiData.nombre, apiData);
        
        return {
            exito: true,
            datos: apiData.datos[indice],
            mensaje: 'Registro actualizado exitosamente',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Actualizar registro parcialmente
     */
    actualizarParcial(apiData, esquema, parametros) {
        const { id, datos } = parametros;
        const indice = apiData.datos.findIndex(item => item.id === id);
        
        if (indice === -1) {
            return { exito: false, error: 'Registro no encontrado', codigo: 'NOT_FOUND' };
        }
        
        // Validar solo los campos proporcionados
        const esquemaParcial = esquema.fork(Object.keys(datos), (schema) => schema.optional());
        const { error, value } = esquemaParcial.validate(datos);
        
        if (error) {
            return { 
                exito: false, 
                error: 'Datos inválidos', 
                detalles: error.details.map(d => d.message),
                codigo: 'VALIDATION_ERROR'
            };
        }
        
        apiData.datos[indice] = {
            ...apiData.datos[indice],
            ...value,
            fechaActualizacion: new Date().toISOString()
        };
        
        this.guardarAPI(apiData.nombre, apiData);
        
        return {
            exito: true,
            datos: apiData.datos[indice],
            mensaje: 'Registro actualizado parcialmente',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Eliminar registro
     */
    eliminar(apiData, parametros) {
        const { id } = parametros;
        const longitudInicial = apiData.datos.length;
        
        apiData.datos = apiData.datos.filter(item => item.id !== id);
        
        if (apiData.datos.length === longitudInicial) {
            return { exito: false, error: 'Registro no encontrado', codigo: 'NOT_FOUND' };
        }
        
        this.guardarAPI(apiData.nombre, apiData);
        
        return {
            exito: true,
            mensaje: 'Registro eliminado exitosamente',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Obtener lista de APIs creadas
     */
    listarAPIs() {
        const apis = Array.from(this.apis.values()).map(api => ({
            nombre: api.nombre,
            descripcion: api.configuracion.descripcion,
            version: api.configuracion.version,
            registros: api.datos.length,
            fechaCreacion: api.fechaCreacion,
            rutas: Object.keys(api.rutas).length
        }));
        
        return { exito: true, apis, total: apis.length };
    }

    /**
     * Obtener documentación de una API
     */
    obtenerDocumentacion(nombre) {
        if (!this.apis.has(nombre)) {
            return { exito: false, error: 'API no encontrada' };
        }
        
        const api = this.apis.get(nombre);
        return { exito: true, documentacion: api.documentacion };
    }

    /**
     * Eliminar API
     */
    eliminarAPI(nombre) {
        try {
            if (!this.apis.has(nombre)) {
                return { exito: false, error: 'API no encontrada' };
            }
            
            this.apis.delete(nombre);
            this.esquemas.delete(nombre);
            
            // Eliminar archivo
            const archivoAPI = path.join(this.directorioAPIs, `${nombre}.json`);
            if (fs.existsSync(archivoAPI)) {
                fs.unlinkSync(archivoAPI);
            }
            
            this.log('INFO', `API '${nombre}' eliminada`);
            return { exito: true, mensaje: 'API eliminada exitosamente' };
            
        } catch (error) {
            this.log('ERROR', `Error al eliminar API: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Guardar API en archivo
     */
    guardarAPI(nombre, api) {
        try {
            const archivo = path.join(this.directorioAPIs, `${nombre}.json`);
            fs.writeFileSync(archivo, JSON.stringify(api, null, 2));
        } catch (error) {
            this.log('ERROR', `Error al guardar API: ${error.message}`);
        }
    }

    /**
     * Cargar API desde archivo
     */
    cargarAPI(nombre) {
        try {
            const archivo = path.join(this.directorioAPIs, `${nombre}.json`);
            if (fs.existsSync(archivo)) {
                const api = JSON.parse(fs.readFileSync(archivo, 'utf8'));
                this.apis.set(nombre, api);
                
                // Regenerar esquema
                const esquema = this.generarEsquema(api.configuracion.campos, api.configuracion.validaciones);
                this.esquemas.set(nombre, esquema);
                
                return true;
            }
            return false;
        } catch (error) {
            this.log('ERROR', `Error al cargar API: ${error.message}`);
            return false;
        }
    }

    /**
     * Cargar todas las APIs guardadas
     */
    cargarTodasAPIs() {
        try {
            if (!fs.existsSync(this.directorioAPIs)) {
                return;
            }
            
            const archivos = fs.readdirSync(this.directorioAPIs);
            archivos.forEach(archivo => {
                if (archivo.endsWith('.json')) {
                    const nombre = path.basename(archivo, '.json');
                    this.cargarAPI(nombre);
                }
            });
            
            this.log('INFO', `Cargadas ${archivos.length} APIs`);
        } catch (error) {
            this.log('ERROR', `Error al cargar APIs: ${error.message}`);
        }
    }

    /**
     * Utilidades
     */
    limpiarNombre(nombre) {
        return nombre.toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    mapearTipoSwagger(tipo) {
        const mapeo = {
            string: 'string',
            number: 'number',
            boolean: 'boolean',
            date: 'string',
            email: 'string',
            array: 'array'
        };
        return mapeo[tipo] || 'string';
    }

    log(nivel, mensaje) {
        try {
            const timestamp = new Date().toISOString();
            const logEntry = `[${timestamp}] ${nivel}: ${mensaje}\n`;
            
            fs.appendFileSync(this.logFile, logEntry);
            console.log(`${nivel}: ${mensaje}`);
        } catch (error) {
            console.error('Error en logging:', error.message);
        }
    }
}

module.exports = GeneradorAPI;