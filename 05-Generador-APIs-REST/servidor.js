const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const GeneradorAPI = require('./generador');

/**
 * Servidor Express para el Generador de APIs REST
 * Incluye documentación Swagger automática y endpoints dinámicos
 */

const app = express();
const puerto = process.env.PORT || 3005;
let generador;

// Inicializar generador
try {
    generador = new GeneradorAPI();
    generador.cargarTodasAPIs();
    console.log('✅ Generador de APIs inicializado correctamente');
} catch (error) {
    console.error('❌ Error al inicializar generador:', error.message);
    process.exit(1);
}

// Middleware de seguridad
app.use(helmet());
app.use(cors({
    origin: ['http://localhost:3005', 'http://127.0.0.1:3005'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: { error: 'Demasiadas peticiones', codigo: 'RATE_LIMIT' }
});
app.use(limiter);

// Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(__dirname));

// Logging
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

// Configuración Swagger
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Generador de APIs REST',
            version: '1.0.0',
            description: 'Sistema para generar APIs REST automáticamente'
        },
        servers: [
            { url: `http://localhost:${puerto}`, description: 'Servidor de desarrollo' }
        ]
    },
    apis: ['./servidor.js']
};

const specs = swaggerJsdoc(swaggerOptions);

// Rutas principales

/**
 * @swagger
 * /:
 *   get:
 *     summary: Interfaz web principal
 *     responses:
 *       200:
 *         description: Página principal
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

/**
 * @swagger
 * /salud:
 *   get:
 *     summary: Estado del servidor
 *     responses:
 *       200:
 *         description: Estado del servidor
 */
app.get('/salud', (req, res) => {
    const apis = generador.listarAPIs();
    res.json({
        exito: true,
        estado: 'activo',
        apisCreadas: apis.total,
        timestamp: new Date().toISOString()
    });
});

// Documentación Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));

/**
 * @swagger
 * /admin/apis:
 *   get:
 *     summary: Listar todas las APIs
 *     responses:
 *       200:
 *         description: Lista de APIs creadas
 *   post:
 *     summary: Crear nueva API
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               configuracion:
 *                 type: object
 *     responses:
 *       201:
 *         description: API creada exitosamente
 */
app.get('/admin/apis', (req, res, next) => {
    try {
        const resultado = generador.listarAPIs();
        res.json(resultado);
    } catch (error) {
        next(error);
    }
});

app.post('/admin/apis', (req, res, next) => {
    try {
        const { nombre, configuracion } = req.body;
        
        if (!nombre || !configuracion) {
            return res.status(400).json({
                exito: false,
                error: 'Nombre y configuración son requeridos',
                codigo: 'DATOS_REQUERIDOS'
            });
        }
        
        const resultado = generador.crearAPI(nombre, configuracion);
        
        if (resultado.exito) {
            // Registrar rutas dinámicamente
            registrarRutasAPI(nombre);
            res.status(201).json(resultado);
        } else {
            res.status(400).json(resultado);
        }
    } catch (error) {
        next(error);
    }
});

/**
 * @swagger
 * /admin/apis/{nombre}:
 *   get:
 *     summary: Obtener documentación de API
 *     parameters:
 *       - name: nombre
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Documentación de la API
 *   delete:
 *     summary: Eliminar API
 *     parameters:
 *       - name: nombre
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API eliminada exitosamente
 */
app.get('/admin/apis/:nombre', (req, res, next) => {
    try {
        const { nombre } = req.params;
        const resultado = generador.obtenerDocumentacion(nombre);
        
        if (resultado.exito) {
            res.json(resultado);
        } else {
            res.status(404).json(resultado);
        }
    } catch (error) {
        next(error);
    }
});

app.delete('/admin/apis/:nombre', (req, res, next) => {
    try {
        const { nombre } = req.params;
        const resultado = generador.eliminarAPI(nombre);
        
        if (resultado.exito) {
            res.json(resultado);
        } else {
            res.status(404).json(resultado);
        }
    } catch (error) {
        next(error);
    }
});

/**
 * Registra rutas dinámicas para una API
 */
function registrarRutasAPI(nombreAPI) {
    const rutaBase = `/api/${nombreAPI}`;
    
    // GET /{api} - Listar
    app.get(rutaBase, (req, res, next) => {
        try {
            const parametros = {
                filtros: {},
                page: req.query.page,
                limit: req.query.limit,
                sort: req.query.sort,
                order: req.query.order
            };
            
            // Extraer filtros de query params
            Object.keys(req.query).forEach(key => {
                if (!['page', 'limit', 'sort', 'order'].includes(key)) {
                    parametros.filtros[key] = req.query[key];
                }
            });
            
            const resultado = generador.ejecutarOperacion(nombreAPI, 'listar', parametros);
            res.json(resultado);
        } catch (error) {
            next(error);
        }
    });
    
    // POST /{api} - Crear
    app.post(rutaBase, (req, res, next) => {
        try {
            const resultado = generador.ejecutarOperacion(nombreAPI, 'crear', {
                datos: req.body
            });
            
            if (resultado.exito) {
                res.status(201).json(resultado);
            } else {
                res.status(400).json(resultado);
            }
        } catch (error) {
            next(error);
        }
    });
    
    // GET /{api}/{id} - Obtener por ID
    app.get(`${rutaBase}/:id`, (req, res, next) => {
        try {
            const resultado = generador.ejecutarOperacion(nombreAPI, 'obtener', {
                id: req.params.id
            });
            
            if (resultado.exito) {
                res.json(resultado);
            } else {
                res.status(404).json(resultado);
            }
        } catch (error) {
            next(error);
        }
    });
    
    // PUT /{api}/{id} - Actualizar completo
    app.put(`${rutaBase}/:id`, (req, res, next) => {
        try {
            const resultado = generador.ejecutarOperacion(nombreAPI, 'actualizar', {
                id: req.params.id,
                datos: req.body
            });
            
            if (resultado.exito) {
                res.json(resultado);
            } else {
                const status = resultado.codigo === 'NOT_FOUND' ? 404 : 400;
                res.status(status).json(resultado);
            }
        } catch (error) {
            next(error);
        }
    });
    
    // PATCH /{api}/{id} - Actualizar parcial
    app.patch(`${rutaBase}/:id`, (req, res, next) => {
        try {
            const resultado = generador.ejecutarOperacion(nombreAPI, 'actualizarParcial', {
                id: req.params.id,
                datos: req.body
            });
            
            if (resultado.exito) {
                res.json(resultado);
            } else {
                const status = resultado.codigo === 'NOT_FOUND' ? 404 : 400;
                res.status(status).json(resultado);
            }
        } catch (error) {
            next(error);
        }
    });
    
    // DELETE /{api}/{id} - Eliminar
    app.delete(`${rutaBase}/:id`, (req, res, next) => {
        try {
            const resultado = generador.ejecutarOperacion(nombreAPI, 'eliminar', {
                id: req.params.id
            });
            
            if (resultado.exito) {
                res.json(resultado);
            } else {
                res.status(404).json(resultado);
            }
        } catch (error) {
            next(error);
        }
    });
    
    console.log(`✅ Rutas registradas para API: ${nombreAPI}`);
}

// Registrar rutas para APIs existentes
function registrarAPIsExistentes() {
    const apis = generador.listarAPIs();
    if (apis.exito) {
        apis.apis.forEach(api => {
            registrarRutasAPI(api.nombre);
        });
        console.log(`📋 Registradas ${apis.apis.length} APIs existentes`);
    }
}

// Middleware de manejo de errores
app.use((error, req, res, next) => {
    console.error('Error en API:', error);
    
    let statusCode = 500;
    let codigo = 'ERROR_INTERNO';
    
    if (error.message.includes('no encontrado')) {
        statusCode = 404;
        codigo = 'NO_ENCONTRADO';
    } else if (error.message.includes('válido') || error.message.includes('requerido')) {
        statusCode = 400;
        codigo = 'DATOS_INVALIDOS';
    }
    
    res.status(statusCode).json({
        exito: false,
        error: error.message,
        codigo,
        timestamp: new Date().toISOString()
    });
});

// Ruta para endpoints no encontrados
app.use('*', (req, res) => {
    res.status(404).json({
        exito: false,
        error: 'Endpoint no encontrado',
        codigo: 'ENDPOINT_NO_ENCONTRADO',
        ruta: req.originalUrl,
        metodo: req.method,
        sugerencia: 'Verifica la documentación en /docs'
    });
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
    console.log('🛑 Cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 Cerrando servidor...');
    process.exit(0);
});

// Iniciar servidor
app.listen(puerto, () => {
    console.log('🚀 ================================');
    console.log('🔧 Generador de APIs REST');
    console.log(`🌐 Servidor: http://localhost:${puerto}`);
    console.log(`📚 Documentación: http://localhost:${puerto}/docs`);
    console.log('📋 Endpoints principales:');
    console.log('   GET    /                     - Interfaz web');
    console.log('   GET    /salud                - Estado del servidor');
    console.log('   GET    /docs                 - Documentación Swagger');
    console.log('   GET    /admin/apis           - Listar APIs');
    console.log('   POST   /admin/apis           - Crear API');
    console.log('   GET    /admin/apis/:nombre   - Documentación API');
    console.log('   DELETE /admin/apis/:nombre   - Eliminar API');
    console.log('   *      /api/:nombre/*        - Endpoints dinámicos');
    console.log('🚀 ================================');
    
    // Registrar APIs existentes
    registrarAPIsExistentes();
});