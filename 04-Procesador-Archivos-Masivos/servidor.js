const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ProcesadorArchivos = require('./procesador');

/**
 * Servidor Express para el Procesador de Archivos Masivos
 * API REST con carga de archivos y procesamiento en tiempo real
 */

const app = express();
const puerto = process.env.PORT || 3004;
let procesador;

// Inicializar procesador
try {
    procesador = new ProcesadorArchivos();
    console.log('✅ Procesador inicializado correctamente');
} catch (error) {
    console.error('❌ Error al inicializar procesador:', error.message);
    process.exit(1);
}

// Configurar multer para carga de archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, procesador.directorioEntrada);
    },
    filename: (req, file, cb) => {
        const timestamp = Date.now();
        const extension = path.extname(file.originalname);
        cb(null, `upload_${timestamp}${extension}`);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 500 * 1024 * 1024, // 500MB máximo
        files: 1
    },
    fileFilter: (req, file, cb) => {
        // Permitir archivos de texto principalmente
        const tiposPermitidos = ['.txt', '.csv', '.log', '.json', '.xml'];
        const extension = path.extname(file.originalname).toLowerCase();
        
        if (tiposPermitidos.includes(extension) || file.mimetype.startsWith('text/')) {
            cb(null, true);
        } else {
            cb(new Error('Tipo de archivo no soportado'), false);
        }
    }
});

// Middleware
app.use(cors({
    origin: ['http://localhost:3004', 'http://127.0.0.1:3004'],
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(__dirname));

// Middleware de logging
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

// Almacenar trabajos en progreso
const trabajosEnProgreso = new Map();

// Rutas

/**
 * GET / - Servir interfaz web
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

/**
 * GET /salud - Estado del servidor
 */
app.get('/salud', (req, res) => {
    res.json({
        exito: true,
        estado: 'activo',
        trabajosActivos: trabajosEnProgreso.size,
        maxWorkers: procesador.maxWorkers,
        timestamp: new Date().toISOString()
    });
});

/**
 * POST /subir - Subir archivo para procesamiento
 */
app.post('/subir', upload.single('archivo'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                exito: false,
                error: 'No se proporcionó archivo',
                codigo: 'ARCHIVO_REQUERIDO'
            });
        }

        // Obtener estadísticas del archivo
        const estadisticas = await procesador.obtenerEstadisticasArchivo(req.file.path);
        
        res.json({
            exito: true,
            mensaje: 'Archivo subido exitosamente',
            archivo: {
                id: path.basename(req.file.path, path.extname(req.file.path)),
                nombre: req.file.originalname,
                ruta: req.file.path,
                estadisticas: estadisticas.estadisticas
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /procesar/lineas - Procesar archivo línea por línea
 */
app.post('/procesar/lineas', async (req, res, next) => {
    try {
        const { archivoId, operacion, parametros } = req.body;
        
        if (!archivoId) {
            return res.status(400).json({
                exito: false,
                error: 'ID del archivo es requerido',
                codigo: 'ARCHIVO_ID_REQUERIDO'
            });
        }

        const archivoPath = path.join(procesador.directorioEntrada, `${archivoId}.txt`);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const trabajoId = `trabajo_${Date.now()}`;
        trabajosEnProgreso.set(trabajoId, { estado: 'iniciando', progreso: 0 });

        // Procesar según operación
        let resultado;
        switch (operacion) {
            case 'filtrar':
                const condicion = new Function('linea', 'numero', parametros.condicion);
                resultado = await procesador.filtrarArchivo(archivoPath, condicion);
                break;
                
            case 'transformar':
                const transformacion = new Function('linea', 'numero', parametros.transformacion);
                resultado = await procesador.transformarArchivo(archivoPath, transformacion);
                break;
                
            case 'estadisticas':
                resultado = await procesador.obtenerEstadisticasArchivo(archivoPath);
                break;
                
            default:
                return res.status(400).json({
                    exito: false,
                    error: 'Operación no soportada',
                    codigo: 'OPERACION_INVALIDA'
                });
        }

        trabajosEnProgreso.delete(trabajoId);

        res.json({
            exito: true,
            trabajoId,
            operacion,
            resultado: resultado.estadisticas || resultado,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /procesar/chunks - Procesar archivo con workers
 */
app.post('/procesar/chunks', async (req, res, next) => {
    try {
        const { archivoId, procesamiento } = req.body;
        
        if (!archivoId) {
            return res.status(400).json({
                exito: false,
                error: 'ID del archivo es requerido',
                codigo: 'ARCHIVO_ID_REQUERIDO'
            });
        }

        const archivoPath = path.join(procesador.directorioEntrada, `${archivoId}.txt`);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const trabajoId = `chunk_${Date.now()}`;
        trabajosEnProgreso.set(trabajoId, { estado: 'procesando', progreso: 0 });

        const procesadorChunk = new Function('datos', 'indice', procesamiento);
        const resultado = await procesador.procesarArchivoChunks(archivoPath, procesadorChunk);

        trabajosEnProgreso.delete(trabajoId);

        res.json({
            exito: true,
            trabajoId,
            resultado: resultado.estadisticas,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        trabajosEnProgreso.delete(req.body.trabajoId);
        next(error);
    }
});

/**
 * POST /dividir - Dividir archivo en partes
 */
app.post('/dividir', async (req, res, next) => {
    try {
        const { archivoId, lineasPorArchivo } = req.body;
        
        if (!archivoId) {
            return res.status(400).json({
                exito: false,
                error: 'ID del archivo es requerido',
                codigo: 'ARCHIVO_ID_REQUERIDO'
            });
        }

        const archivoPath = path.join(procesador.directorioEntrada, `${archivoId}.txt`);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const lineas = lineasPorArchivo || 10000;
        const resultado = await procesador.dividirArchivo(archivoPath, lineas);

        res.json({
            exito: true,
            operacion: 'dividir',
            resultado: resultado.estadisticas,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /combinar - Combinar múltiples archivos
 */
app.post('/combinar', async (req, res, next) => {
    try {
        const { archivos, nombreSalida } = req.body;
        
        if (!archivos || !Array.isArray(archivos) || archivos.length === 0) {
            return res.status(400).json({
                exito: false,
                error: 'Lista de archivos es requerida',
                codigo: 'ARCHIVOS_REQUERIDOS'
            });
        }

        // Convertir IDs a rutas completas
        const rutasArchivos = archivos.map(id => {
            const ruta = path.join(procesador.directorioSalida, `${id}.txt`);
            if (!fs.existsSync(ruta)) {
                throw new Error(`Archivo no encontrado: ${id}`);
            }
            return ruta;
        });

        const resultado = await procesador.combinarArchivos(rutasArchivos, nombreSalida);

        res.json({
            exito: true,
            operacion: 'combinar',
            resultado: resultado.estadisticas,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /trabajos - Obtener trabajos en progreso
 */
app.get('/trabajos', (req, res) => {
    const trabajos = Array.from(trabajosEnProgreso.entries()).map(([id, info]) => ({
        id,
        ...info
    }));

    res.json({
        exito: true,
        trabajos,
        cantidad: trabajos.length,
        timestamp: new Date().toISOString()
    });
});

/**
 * GET /archivos - Listar archivos disponibles
 */
app.get('/archivos', (req, res, next) => {
    try {
        const directorios = ['entrada', 'salida'];
        const archivos = {};
        
        directorios.forEach(dir => {
            const dirPath = path.join(__dirname, dir);
            if (fs.existsSync(dirPath)) {
                archivos[dir] = fs.readdirSync(dirPath).map(archivo => {
                    const archivoPath = path.join(dirPath, archivo);
                    const stats = fs.statSync(archivoPath);
                    return {
                        nombre: archivo,
                        id: path.basename(archivo, path.extname(archivo)),
                        tamaño: stats.size,
                        fechaModificacion: stats.mtime,
                        extension: path.extname(archivo)
                    };
                });
            } else {
                archivos[dir] = [];
            }
        });
        
        res.json({
            exito: true,
            archivos,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /descargar/:archivo - Descargar archivo procesado
 */
app.get('/descargar/:archivo', (req, res, next) => {
    try {
        const { archivo } = req.params;
        const archivoPath = path.join(procesador.directorioSalida, archivo);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${archivo}"`);
        res.sendFile(archivoPath);
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /limpiar - Limpiar archivos temporales
 */
app.delete('/limpiar', (req, res, next) => {
    try {
        procesador.limpiarTemporales();
        
        res.json({
            exito: true,
            mensaje: 'Archivos temporales limpiados',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

// Middleware de manejo de errores
app.use((error, req, res, next) => {
    console.error('Error en API:', error);
    
    let statusCode = 500;
    let codigo = 'ERROR_INTERNO';
    
    if (error.message.includes('no encontrado')) {
        statusCode = 404;
        codigo = 'ARCHIVO_NO_ENCONTRADO';
    } else if (error.message.includes('válido') || error.message.includes('requerido')) {
        statusCode = 400;
        codigo = 'DATOS_INVALIDOS';
    } else if (error.code === 'LIMIT_FILE_SIZE') {
        statusCode = 413;
        codigo = 'ARCHIVO_MUY_GRANDE';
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
        metodo: req.method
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
    console.log('📊 Procesador de Archivos Masivos');
    console.log(`🌐 Servidor: http://localhost:${puerto}`);
    console.log(`⚡ Workers disponibles: ${procesador.maxWorkers}`);
    console.log('📋 Endpoints disponibles:');
    console.log('   GET    /                     - Interfaz web');
    console.log('   GET    /salud                - Estado del servidor');
    console.log('   POST   /subir                - Subir archivo');
    console.log('   POST   /procesar/lineas      - Procesar línea por línea');
    console.log('   POST   /procesar/chunks      - Procesar con workers');
    console.log('   POST   /dividir              - Dividir archivo');
    console.log('   POST   /combinar             - Combinar archivos');
    console.log('   GET    /trabajos             - Trabajos en progreso');
    console.log('   GET    /archivos             - Listar archivos');
    console.log('   GET    /descargar/:archivo   - Descargar archivo');
    console.log('   DELETE /limpiar              - Limpiar temporales');
    console.log('🚀 ================================');
});