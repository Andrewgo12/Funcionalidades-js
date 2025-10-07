const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ConversorArchivos = require('./conversor');

/**
 * Servidor Express para el Conversor de Archivos
 * API REST completa con carga de archivos y conversiones
 */

const app = express();
const puerto = process.env.PORT || 3001;
let conversor;

// Inicializar conversor
try {
    conversor = new ConversorArchivos();
    console.log('✅ Conversor inicializado correctamente');
} catch (error) {
    console.error('❌ Error al inicializar conversor:', error.message);
    process.exit(1);
}

// Configurar multer para carga de archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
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
        fileSize: 50 * 1024 * 1024, // 50MB máximo
        files: 1
    },
    fileFilter: (req, file, cb) => {
        const validacion = conversor.validarFormato(file.originalname);
        if (validacion.valido) {
            cb(null, true);
        } else {
            cb(new Error(validacion.mensaje), false);
        }
    }
});

// Middleware
app.use(cors({
    origin: ['http://localhost:3001', 'http://127.0.0.1:3001'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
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

// Middleware de manejo de errores
const manejarError = (error, req, res, next) => {
    console.error('Error en API:', error);
    
    let statusCode = 500;
    let codigo = 'ERROR_INTERNO';
    
    if (error.message.includes('no existe')) {
        statusCode = 404;
        codigo = 'ARCHIVO_NO_ENCONTRADO';
    } else if (error.message.includes('válido') || error.message.includes('formato')) {
        statusCode = 400;
        codigo = 'FORMATO_INVALIDO';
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
};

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
        formatosValidos: conversor.formatosValidos,
        timestamp: new Date().toISOString()
    });
});

/**
 * POST /subir - Subir archivo para conversión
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

        const infoArchivo = conversor.obtenerInfoArchivo(req.file.path);
        
        res.json({
            exito: true,
            mensaje: 'Archivo subido exitosamente',
            archivo: {
                id: path.basename(req.file.path, path.extname(req.file.path)),
                nombre: req.file.originalname,
                ruta: req.file.path,
                ...infoArchivo
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /convertir/json-csv - Convertir JSON a CSV
 */
app.post('/convertir/json-csv', async (req, res, next) => {
    try {
        const { datos, nombreArchivo } = req.body;
        
        if (!datos) {
            return res.status(400).json({
                exito: false,
                error: 'Los datos JSON son requeridos',
                codigo: 'DATOS_REQUERIDOS'
            });
        }

        const resultado = conversor.jsonACSV(datos, nombreArchivo);
        
        if (resultado.exito) {
            res.json({
                ...resultado,
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(400).json({
                ...resultado,
                codigo: 'ERROR_CONVERSION',
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        next(error);
    }
});

/**
 * POST /convertir/csv-json - Convertir CSV a JSON
 */
app.post('/convertir/csv-json', async (req, res, next) => {
    try {
        const { archivoId, nombreSalida } = req.body;
        
        if (!archivoId) {
            return res.status(400).json({
                exito: false,
                error: 'ID del archivo es requerido',
                codigo: 'ARCHIVO_ID_REQUERIDO'
            });
        }

        const archivoPath = path.join(__dirname, 'uploads', `${archivoId}.csv`);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo CSV no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const resultado = await conversor.csvAJSON(archivoPath, nombreSalida);
        
        if (resultado.exito) {
            res.json({
                ...resultado,
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(400).json({
                ...resultado,
                codigo: 'ERROR_CONVERSION',
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        next(error);
    }
});

/**
 * POST /convertir/json-xml - Convertir JSON a XML
 */
app.post('/convertir/json-xml', async (req, res, next) => {
    try {
        const { datos, nombreArchivo } = req.body;
        
        if (!datos) {
            return res.status(400).json({
                exito: false,
                error: 'Los datos JSON son requeridos',
                codigo: 'DATOS_REQUERIDOS'
            });
        }

        const resultado = conversor.jsonAXML(datos, nombreArchivo);
        
        if (resultado.exito) {
            res.json({
                ...resultado,
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(400).json({
                ...resultado,
                codigo: 'ERROR_CONVERSION',
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        next(error);
    }
});

/**
 * POST /convertir/xml-json - Convertir XML a JSON
 */
app.post('/convertir/xml-json', async (req, res, next) => {
    try {
        const { archivoId, nombreSalida } = req.body;
        
        if (!archivoId) {
            return res.status(400).json({
                exito: false,
                error: 'ID del archivo es requerido',
                codigo: 'ARCHIVO_ID_REQUERIDO'
            });
        }

        const archivoPath = path.join(__dirname, 'uploads', `${archivoId}.xml`);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo XML no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const resultado = await conversor.xmlAJSON(archivoPath, nombreSalida);
        
        if (resultado.exito) {
            res.json({
                ...resultado,
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(400).json({
                ...resultado,
                codigo: 'ERROR_CONVERSION',
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        next(error);
    }
});

/**
 * GET /descargar/:archivo - Descargar archivo convertido
 */
app.get('/descargar/:archivo', (req, res, next) => {
    try {
        const { archivo } = req.params;
        const archivoPath = path.join(__dirname, 'salidas', archivo);
        
        if (!fs.existsSync(archivoPath)) {
            return res.status(404).json({
                exito: false,
                error: 'Archivo no encontrado',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const extension = path.extname(archivo).toLowerCase();
        let contentType = 'application/octet-stream';
        
        switch (extension) {
            case '.json':
                contentType = 'application/json';
                break;
            case '.csv':
                contentType = 'text/csv';
                break;
            case '.xml':
                contentType = 'application/xml';
                break;
        }

        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${archivo}"`);
        res.sendFile(archivoPath);
    } catch (error) {
        next(error);
    }
});

/**
 * GET /archivos - Listar archivos disponibles
 */
app.get('/archivos', (req, res, next) => {
    try {
        const directorios = ['uploads', 'salidas'];
        const archivos = {};
        
        directorios.forEach(dir => {
            const dirPath = path.join(__dirname, dir);
            if (fs.existsSync(dirPath)) {
                archivos[dir] = fs.readdirSync(dirPath).map(archivo => {
                    const archivoPath = path.join(dirPath, archivo);
                    return conversor.obtenerInfoArchivo(archivoPath);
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
 * DELETE /limpiar - Limpiar archivos temporales
 */
app.delete('/limpiar', (req, res, next) => {
    try {
        conversor.limpiarTemporales();
        
        // Limpiar uploads antiguos (más de 1 hora)
        const uploadsDir = path.join(__dirname, 'uploads');
        if (fs.existsSync(uploadsDir)) {
            const archivos = fs.readdirSync(uploadsDir);
            const ahora = Date.now();
            
            archivos.forEach(archivo => {
                const archivoPath = path.join(uploadsDir, archivo);
                const stats = fs.statSync(archivoPath);
                const tiempoTranscurrido = ahora - stats.mtime.getTime();
                
                // Eliminar archivos de más de 1 hora
                if (tiempoTranscurrido > 3600000) {
                    fs.unlinkSync(archivoPath);
                }
            });
        }
        
        res.json({
            exito: true,
            mensaje: 'Archivos temporales limpiados',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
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
    console.log('📁 Conversor de Archivos');
    console.log(`🌐 Servidor: http://localhost:${puerto}`);
    console.log(`📂 Formatos: ${conversor.formatosValidos.join(', ')}`);
    console.log('📋 Endpoints disponibles:');
    console.log('   GET    /                     - Interfaz web');
    console.log('   GET    /salud                - Estado del servidor');
    console.log('   POST   /subir                - Subir archivo');
    console.log('   POST   /convertir/json-csv   - JSON → CSV');
    console.log('   POST   /convertir/csv-json   - CSV → JSON');
    console.log('   POST   /convertir/json-xml   - JSON → XML');
    console.log('   POST   /convertir/xml-json   - XML → JSON');
    console.log('   GET    /descargar/:archivo   - Descargar archivo');
    console.log('   GET    /archivos             - Listar archivos');
    console.log('   DELETE /limpiar              - Limpiar temporales');
    console.log('🚀 ================================');
});