const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

/**
 * Servidor Node.js con Express - Configuración completa y robusta
 * Incluye middleware de seguridad, logging, rate limiting y manejo de errores
 */

class ServidorExpress {
    constructor() {
        this.app = express();
        this.puerto = process.env.PORT || 3002;
        this.entorno = process.env.NODE_ENV || 'development';
        this.logFile = path.join(__dirname, 'servidor.log');
        
        this.configurarMiddleware();
        this.configurarRutas();
        this.configurarManejoErrores();
        
        this.log('INFO', 'Servidor Express inicializado');
    }

    /**
     * Configura middleware de seguridad y utilidades
     */
    configurarMiddleware() {
        // Seguridad con Helmet
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:"]
                }
            }
        }));

        // Compresión GZIP
        this.app.use(compression());

        // CORS configurado
        this.app.use(cors({
            origin: this.entorno === 'production' 
                ? ['https://midominio.com'] 
                : ['http://localhost:3002', 'http://127.0.0.1:3002'],
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
            credentials: true
        }));

        // Rate limiting
        const limiter = rateLimit({
            windowMs: 15 * 60 * 1000, // 15 minutos
            max: this.entorno === 'production' ? 100 : 1000, // límite de requests
            message: {
                error: 'Demasiadas peticiones desde esta IP',
                codigo: 'RATE_LIMIT_EXCEEDED',
                reintentar: '15 minutos'
            },
            standardHeaders: true,
            legacyHeaders: false
        });
        this.app.use(limiter);

        // Parsing de JSON y URL
        this.app.use(express.json({ 
            limit: '10mb',
            verify: (req, res, buf) => {
                try {
                    JSON.parse(buf);
                } catch (e) {
                    res.status(400).json({
                        error: 'JSON inválido',
                        codigo: 'INVALID_JSON'
                    });
                    return;
                }
            }
        }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // Archivos estáticos
        this.app.use(express.static(path.join(__dirname, 'public')));

        // Logging con Morgan
        const logFormat = this.entorno === 'production' ? 'combined' : 'dev';
        this.app.use(morgan(logFormat, {
            stream: {
                write: (message) => {
                    this.log('ACCESS', message.trim());
                }
            }
        }));

        // Middleware personalizado de logging
        this.app.use((req, res, next) => {
            req.timestamp = new Date().toISOString();
            req.requestId = this.generarId();
            
            this.log('REQUEST', `${req.requestId} - ${req.method} ${req.url} - IP: ${req.ip}`);
            next();
        });
    }

    /**
     * Configura todas las rutas del servidor
     */
    configurarRutas() {
        // Ruta principal
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'index.html'));
        });

        // Ruta de salud del servidor
        this.app.get('/salud', (req, res) => {
            const estadisticas = this.obtenerEstadisticas();
            res.json({
                estado: 'activo',
                timestamp: new Date().toISOString(),
                entorno: this.entorno,
                version: process.version,
                uptime: process.uptime(),
                memoria: process.memoryUsage(),
                estadisticas
            });
        });

        // API REST básica
        this.configurarAPIRest();

        // Rutas de utilidades
        this.configurarUtilidades();

        // Ruta para archivos no encontrados
        this.app.use('*', (req, res) => {
            this.log('WARN', `Ruta no encontrada: ${req.method} ${req.originalUrl}`);
            res.status(404).json({
                error: 'Ruta no encontrada',
                codigo: 'ROUTE_NOT_FOUND',
                ruta: req.originalUrl,
                metodo: req.method,
                timestamp: new Date().toISOString()
            });
        });
    }

    /**
     * Configura API REST básica para demostración
     */
    configurarAPIRest() {
        const router = express.Router();

        // Middleware de validación para API
        router.use((req, res, next) => {
            res.setHeader('X-API-Version', '1.0');
            next();
        });

        // GET /api/datos - Obtener datos
        router.get('/datos', (req, res) => {
            const datos = this.obtenerDatosMuestra();
            res.json({
                exito: true,
                datos,
                cantidad: datos.length,
                timestamp: new Date().toISOString()
            });
        });

        // POST /api/datos - Crear dato
        router.post('/datos', (req, res) => {
            try {
                const { nombre, valor } = req.body;
                
                if (!nombre || valor === undefined) {
                    return res.status(400).json({
                        error: 'Nombre y valor son requeridos',
                        codigo: 'CAMPOS_REQUERIDOS'
                    });
                }

                const nuevoDato = {
                    id: this.generarId(),
                    nombre,
                    valor,
                    fechaCreacion: new Date().toISOString()
                };

                this.log('INFO', `Dato creado: ${JSON.stringify(nuevoDato)}`);
                
                res.status(201).json({
                    exito: true,
                    mensaje: 'Dato creado exitosamente',
                    dato: nuevoDato,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                this.log('ERROR', `Error al crear dato: ${error.message}`);
                res.status(500).json({
                    error: 'Error interno del servidor',
                    codigo: 'INTERNAL_ERROR'
                });
            }
        });

        // PUT /api/datos/:id - Actualizar dato
        router.put('/datos/:id', (req, res) => {
            try {
                const { id } = req.params;
                const { nombre, valor } = req.body;

                if (!id) {
                    return res.status(400).json({
                        error: 'ID es requerido',
                        codigo: 'ID_REQUERIDO'
                    });
                }

                const datoActualizado = {
                    id,
                    nombre,
                    valor,
                    fechaActualizacion: new Date().toISOString()
                };

                this.log('INFO', `Dato actualizado: ${JSON.stringify(datoActualizado)}`);

                res.json({
                    exito: true,
                    mensaje: 'Dato actualizado exitosamente',
                    dato: datoActualizado,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                this.log('ERROR', `Error al actualizar dato: ${error.message}`);
                res.status(500).json({
                    error: 'Error interno del servidor',
                    codigo: 'INTERNAL_ERROR'
                });
            }
        });

        // DELETE /api/datos/:id - Eliminar dato
        router.delete('/datos/:id', (req, res) => {
            try {
                const { id } = req.params;

                if (!id) {
                    return res.status(400).json({
                        error: 'ID es requerido',
                        codigo: 'ID_REQUERIDO'
                    });
                }

                this.log('INFO', `Dato eliminado: ${id}`);

                res.json({
                    exito: true,
                    mensaje: 'Dato eliminado exitosamente',
                    id,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                this.log('ERROR', `Error al eliminar dato: ${error.message}`);
                res.status(500).json({
                    error: 'Error interno del servidor',
                    codigo: 'INTERNAL_ERROR'
                });
            }
        });

        this.app.use('/api', router);
    }

    /**
     * Configura rutas de utilidades
     */
    configurarUtilidades() {
        // Información del sistema
        this.app.get('/sistema', (req, res) => {
            res.json({
                plataforma: process.platform,
                arquitectura: process.arch,
                version: process.version,
                memoria: process.memoryUsage(),
                uptime: process.uptime(),
                pid: process.pid,
                timestamp: new Date().toISOString()
            });
        });

        // Logs del servidor
        this.app.get('/logs', (req, res) => {
            try {
                if (fs.existsSync(this.logFile)) {
                    const logs = fs.readFileSync(this.logFile, 'utf8')
                        .split('\n')
                        .filter(line => line.trim())
                        .slice(-100); // Últimas 100 líneas

                    res.json({
                        logs,
                        cantidad: logs.length,
                        timestamp: new Date().toISOString()
                    });
                } else {
                    res.json({
                        logs: [],
                        mensaje: 'No hay logs disponibles'
                    });
                }
            } catch (error) {
                res.status(500).json({
                    error: 'Error al leer logs',
                    codigo: 'LOG_READ_ERROR'
                });
            }
        });

        // Test de conectividad
        this.app.get('/ping', (req, res) => {
            res.json({
                mensaje: 'pong',
                timestamp: new Date().toISOString(),
                latencia: Date.now() - new Date(req.timestamp).getTime()
            });
        });
    }

    /**
     * Configura manejo global de errores
     */
    configurarManejoErrores() {
        // Manejo de errores 404
        this.app.use((req, res, next) => {
            const error = new Error(`Ruta no encontrada: ${req.originalUrl}`);
            error.status = 404;
            next(error);
        });

        // Manejo global de errores
        this.app.use((error, req, res, next) => {
            this.log('ERROR', `${req.requestId} - ${error.message} - Stack: ${error.stack}`);

            const statusCode = error.status || 500;
            const esProduccion = this.entorno === 'production';

            res.status(statusCode).json({
                error: esProduccion ? 'Error interno del servidor' : error.message,
                codigo: error.codigo || 'INTERNAL_ERROR',
                timestamp: new Date().toISOString(),
                requestId: req.requestId,
                ...(esProduccion ? {} : { stack: error.stack })
            });
        });
    }

    /**
     * Obtiene datos de muestra para la API
     */
    obtenerDatosMuestra() {
        return [
            { id: '1', nombre: 'Usuario 1', valor: 100, activo: true },
            { id: '2', nombre: 'Usuario 2', valor: 200, activo: false },
            { id: '3', nombre: 'Usuario 3', valor: 300, activo: true }
        ];
    }

    /**
     * Obtiene estadísticas del servidor
     */
    obtenerEstadisticas() {
        return {
            requestsTotal: this.requestsTotal || 0,
            erroresTotal: this.erroresTotal || 0,
            inicioServidor: this.inicioServidor || new Date().toISOString(),
            ultimaActividad: new Date().toISOString()
        };
    }

    /**
     * Genera ID único
     */
    generarId() {
        return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Sistema de logging
     */
    log(nivel, mensaje) {
        try {
            const timestamp = new Date().toISOString();
            const logEntry = `[${timestamp}] ${nivel}: ${mensaje}\n`;
            
            fs.appendFileSync(this.logFile, logEntry);
            
            if (this.entorno !== 'production') {
                console.log(`${nivel}: ${mensaje}`);
            }
        } catch (error) {
            console.error('Error en logging:', error.message);
        }
    }

    /**
     * Inicia el servidor
     */
    iniciar() {
        this.inicioServidor = new Date().toISOString();
        
        this.servidor = this.app.listen(this.puerto, () => {
            console.log('🚀 ================================');
            console.log('⚡ Servidor Node.js con Express');
            console.log(`🌐 URL: http://localhost:${this.puerto}`);
            console.log(`🔧 Entorno: ${this.entorno}`);
            console.log(`📝 Logs: ${this.logFile}`);
            console.log('📋 Endpoints disponibles:');
            console.log('   GET    /                 - Página principal');
            console.log('   GET    /salud            - Estado del servidor');
            console.log('   GET    /sistema          - Info del sistema');
            console.log('   GET    /logs             - Logs del servidor');
            console.log('   GET    /ping             - Test conectividad');
            console.log('   GET    /api/datos        - Obtener datos');
            console.log('   POST   /api/datos        - Crear dato');
            console.log('   PUT    /api/datos/:id    - Actualizar dato');
            console.log('   DELETE /api/datos/:id    - Eliminar dato');
            console.log('🚀 ================================');
            
            this.log('INFO', `Servidor iniciado en puerto ${this.puerto}`);
        });

        // Manejo de cierre graceful
        process.on('SIGTERM', () => this.cerrar());
        process.on('SIGINT', () => this.cerrar());
    }

    /**
     * Cierra el servidor de forma graceful
     */
    cerrar() {
        console.log('🛑 Cerrando servidor...');
        this.log('INFO', 'Iniciando cierre del servidor');
        
        if (this.servidor) {
            this.servidor.close(() => {
                this.log('INFO', 'Servidor cerrado exitosamente');
                process.exit(0);
            });
        } else {
            process.exit(0);
        }
    }
}

// Crear e iniciar servidor si el archivo se ejecuta directamente
if (require.main === module) {
    const servidor = new ServidorExpress();
    servidor.iniciar();
}

module.exports = ServidorExpress;