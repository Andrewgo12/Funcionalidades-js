const express = require('express');
const cors = require('cors');
const path = require('path');
const GestorJSON = require('./gestorJSON');

/**
 * Servidor Express para API REST del Gestor JSON
 * Incluye middleware de validación, manejo de errores y logging
 */

const app = express();
const puerto = process.env.PORT || 3000;
let gestor;

// Inicializar gestor con manejo de errores
try {
    gestor = new GestorJSON('datos.json');
    console.log('✅ Gestor JSON inicializado correctamente');
} catch (error) {
    console.error('❌ Error al inicializar gestor:', error.message);
    process.exit(1);
}

// Middleware de configuración
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(__dirname));

// Middleware de logging
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

// Middleware de validación de parámetros
const validarTabla = (req, res, next) => {
    const { tabla } = req.params;
    if (!tabla || typeof tabla !== 'string' || tabla.trim() === '') {
        return res.status(400).json({
            exito: false,
            error: 'El nombre de la tabla es requerido y debe ser válido',
            codigo: 'TABLA_INVALIDA'
        });
    }
    // Sanitizar nombre de tabla
    req.params.tabla = tabla.trim().toLowerCase();
    next();
};

const validarId = (req, res, next) => {
    const { id } = req.params;
    if (id && (typeof id !== 'string' || id.trim() === '')) {
        return res.status(400).json({
            exito: false,
            error: 'El ID debe ser una cadena válida',
            codigo: 'ID_INVALIDO'
        });
    }
    next();
};

const validarDatos = (req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT') {
        if (!req.body || typeof req.body !== 'object') {
            return res.status(400).json({
                exito: false,
                error: 'Los datos del cuerpo de la petición son requeridos',
                codigo: 'DATOS_REQUERIDOS'
            });
        }
    }
    next();
};

// Middleware de manejo de errores global
const manejarError = (error, req, res, next) => {
    console.error('Error en API:', error);
    
    // Determinar código de estado según el tipo de error
    let statusCode = 500;
    let codigo = 'ERROR_INTERNO';
    
    if (error.message.includes('no existe')) {
        statusCode = 404;
        codigo = 'RECURSO_NO_ENCONTRADO';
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
};

// Rutas de la API

/**
 * GET / - Servir interfaz web
 */
app.get('/', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, 'index.html'));
    } catch (error) {
        res.status(500).json({ exito: false, error: 'Error al cargar interfaz' });
    }
});

/**
 * GET /salud - Verificar estado del servidor
 */
app.get('/salud', (req, res) => {
    try {
        const estadisticas = gestor.obtenerEstadisticas();
        res.json({
            exito: true,
            estado: 'activo',
            timestamp: new Date().toISOString(),
            estadisticas
        });
    } catch (error) {
        res.status(500).json({
            exito: false,
            estado: 'error',
            error: error.message
        });
    }
});

/**
 * POST /crear/:tabla - Crear nuevo registro
 */
app.post('/crear/:tabla', validarTabla, validarDatos, async (req, res, next) => {
    try {
        const { tabla } = req.params;
        const datos = req.body;
        
        const resultado = gestor.crear(tabla, datos);
        
        res.status(201).json({
            exito: true,
            mensaje: 'Registro creado exitosamente',
            datos: resultado,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /obtener/:tabla/:id? - Obtener registros
 */
app.get('/obtener/:tabla/:id?', validarTabla, validarId, async (req, res, next) => {
    try {
        const { tabla, id } = req.params;
        
        const resultado = gestor.obtener(tabla, id);
        
        if (id && !resultado) {
            return res.status(404).json({
                exito: false,
                error: `Registro con ID '${id}' no encontrado`,
                codigo: 'REGISTRO_NO_ENCONTRADO'
            });
        }
        
        res.json({
            exito: true,
            datos: resultado,
            cantidad: Array.isArray(resultado) ? resultado.length : (resultado ? 1 : 0),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /actualizar/:tabla/:id - Actualizar registro
 */
app.put('/actualizar/:tabla/:id', validarTabla, validarId, validarDatos, async (req, res, next) => {
    try {
        const { tabla, id } = req.params;
        const nuevosDatos = req.body;
        
        if (!id) {
            return res.status(400).json({
                exito: false,
                error: 'ID es requerido para actualizar',
                codigo: 'ID_REQUERIDO'
            });
        }
        
        const resultado = gestor.actualizar(tabla, id, nuevosDatos);
        
        if (!resultado) {
            return res.status(404).json({
                exito: false,
                error: `Registro con ID '${id}' no encontrado`,
                codigo: 'REGISTRO_NO_ENCONTRADO'
            });
        }
        
        res.json({
            exito: true,
            mensaje: 'Registro actualizado exitosamente',
            datos: resultado,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /eliminar/:tabla/:id - Eliminar registro
 */
app.delete('/eliminar/:tabla/:id', validarTabla, validarId, async (req, res, next) => {
    try {
        const { tabla, id } = req.params;
        
        if (!id) {
            return res.status(400).json({
                exito: false,
                error: 'ID es requerido para eliminar',
                codigo: 'ID_REQUERIDO'
            });
        }
        
        const resultado = gestor.eliminar(tabla, id);
        
        if (!resultado) {
            return res.status(404).json({
                exito: false,
                error: `Registro con ID '${id}' no encontrado`,
                codigo: 'REGISTRO_NO_ENCONTRADO'
            });
        }
        
        res.json({
            exito: true,
            mensaje: 'Registro eliminado exitosamente',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /buscar/:tabla - Buscar registros
 */
app.get('/buscar/:tabla', validarTabla, async (req, res, next) => {
    try {
        const { tabla } = req.params;
        const { campo, valor } = req.query;
        
        if (!campo || !valor) {
            return res.status(400).json({
                exito: false,
                error: 'Los parámetros "campo" y "valor" son requeridos',
                codigo: 'PARAMETROS_BUSQUEDA_REQUERIDOS'
            });
        }
        
        const resultado = gestor.buscar(tabla, campo, valor);
        
        res.json({
            exito: true,
            datos: resultado,
            cantidad: resultado.length,
            criterio: { campo, valor },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /estadisticas - Obtener estadísticas de la base de datos
 */
app.get('/estadisticas', async (req, res, next) => {
    try {
        const estadisticas = gestor.obtenerEstadisticas();
        res.json({
            exito: true,
            estadisticas,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

// Ruta para manejar endpoints no encontrados
app.use('*', (req, res) => {
    res.status(404).json({
        exito: false,
        error: 'Endpoint no encontrado',
        codigo: 'ENDPOINT_NO_ENCONTRADO',
        ruta: req.originalUrl,
        metodo: req.method
    });
});

// Aplicar middleware de manejo de errores
app.use(manejarError);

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
    console.log(`📊 Gestor de Base de Datos JSON`);
    console.log(`🌐 Servidor: http://localhost:${puerto}`);
    console.log(`📁 Archivo de datos: ${gestor.archivo}`);
    console.log(`📋 Endpoints disponibles:`);
    console.log(`   GET    /                    - Interfaz web`);
    console.log(`   GET    /salud               - Estado del servidor`);
    console.log(`   POST   /crear/:tabla        - Crear registro`);
    console.log(`   GET    /obtener/:tabla/:id? - Obtener registros`);
    console.log(`   PUT    /actualizar/:tabla/:id - Actualizar registro`);
    console.log(`   DELETE /eliminar/:tabla/:id - Eliminar registro`);
    console.log(`   GET    /buscar/:tabla       - Buscar registros`);
    console.log(`   GET    /estadisticas        - Estadísticas DB`);
    console.log('🚀 ================================');
});