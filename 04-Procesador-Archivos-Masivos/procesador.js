const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { Transform } = require('stream');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

/**
 * Clase ProcesadorArchivos - Procesa archivos masivos con streaming y workers
 * Incluye validaciones, manejo de errores, progreso y logging
 */
class ProcesadorArchivos {
    constructor() {
        this.directorioEntrada = path.join(__dirname, 'entrada');
        this.directorioSalida = path.join(__dirname, 'salida');
        this.directorioTemporal = path.join(__dirname, 'temporal');
        this.logFile = path.join(__dirname, 'procesador.log');
        this.maxWorkers = require('os').cpus().length;
        this.chunkSize = 1024 * 1024; // 1MB chunks
        
        this.inicializar();
        this.log('INFO', 'ProcesadorArchivos inicializado');
    }

    /**
     * Inicializa directorios necesarios
     */
    inicializar() {
        try {
            [this.directorioEntrada, this.directorioSalida, this.directorioTemporal].forEach(dir => {
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                }
            });
        } catch (error) {
            this.log('ERROR', `Error en inicialización: ${error.message}`);
            throw error;
        }
    }

    /**
     * Procesa archivo línea por línea con streaming
     * @param {string} archivoEntrada - Ruta del archivo a procesar
     * @param {Function} procesadorLinea - Función para procesar cada línea
     * @param {string} archivoSalida - Archivo de salida
     * @returns {Promise<Object>} Resultado del procesamiento
     */
    async procesarArchivoLineas(archivoEntrada, procesadorLinea, archivoSalida = null) {
        return new Promise((resolve, reject) => {
            try {
                if (!fs.existsSync(archivoEntrada)) {
                    throw new Error('El archivo de entrada no existe');
                }

                const nombreSalida = archivoSalida || `procesado_${Date.now()}.txt`;
                const rutaSalida = path.join(this.directorioSalida, nombreSalida);
                
                const streamEntrada = fs.createReadStream(archivoEntrada);
                const streamSalida = fs.createWriteStream(rutaSalida);
                const rl = readline.createInterface({
                    input: streamEntrada,
                    crlfDelay: Infinity
                });

                let lineasProcesadas = 0;
                let lineasError = 0;
                const inicioTiempo = Date.now();

                rl.on('line', (linea) => {
                    try {
                        const resultado = procesadorLinea(linea, lineasProcesadas);
                        if (resultado !== null && resultado !== undefined) {
                            streamSalida.write(resultado + '\n');
                        }
                        lineasProcesadas++;
                        
                        if (lineasProcesadas % 10000 === 0) {
                            this.log('INFO', `Procesadas ${lineasProcesadas} líneas`);
                        }
                    } catch (error) {
                        lineasError++;
                        this.log('ERROR', `Error en línea ${lineasProcesadas}: ${error.message}`);
                    }
                });

                rl.on('close', () => {
                    streamSalida.end();
                    const tiempoTotal = Date.now() - inicioTiempo;
                    
                    const estadisticas = {
                        lineasProcesadas,
                        lineasError,
                        tiempoMs: tiempoTotal,
                        velocidad: Math.round(lineasProcesadas / (tiempoTotal / 1000)),
                        archivoSalida: rutaSalida,
                        tamañoSalida: fs.statSync(rutaSalida).size
                    };

                    this.log('INFO', `Procesamiento completado: ${JSON.stringify(estadisticas)}`);
                    resolve({ exito: true, estadisticas });
                });

                rl.on('error', (error) => {
                    this.log('ERROR', `Error en procesamiento: ${error.message}`);
                    reject({ exito: false, error: error.message });
                });

            } catch (error) {
                this.log('ERROR', `Error al procesar archivo: ${error.message}`);
                reject({ exito: false, error: error.message });
            }
        });
    }

    /**
     * Procesa archivo en chunks con workers
     * @param {string} archivoEntrada - Archivo a procesar
     * @param {Function} procesadorChunk - Función para procesar chunks
     * @param {Object} opciones - Opciones de procesamiento
     * @returns {Promise<Object>} Resultado del procesamiento
     */
    async procesarArchivoChunks(archivoEntrada, procesadorChunk, opciones = {}) {
        return new Promise(async (resolve, reject) => {
            try {
                if (!fs.existsSync(archivoEntrada)) {
                    throw new Error('El archivo de entrada no existe');
                }

                const stats = fs.statSync(archivoEntrada);
                const tamañoArchivo = stats.size;
                const numChunks = Math.ceil(tamañoArchivo / this.chunkSize);
                const numWorkers = Math.min(this.maxWorkers, numChunks);

                this.log('INFO', `Procesando archivo de ${tamañoArchivo} bytes en ${numChunks} chunks con ${numWorkers} workers`);

                const chunks = this.dividirEnChunks(tamañoArchivo, numChunks);
                const resultados = [];
                let chunksCompletados = 0;
                const inicioTiempo = Date.now();

                // Procesar chunks con workers
                for (let i = 0; i < chunks.length; i += numWorkers) {
                    const batch = chunks.slice(i, i + numWorkers);
                    const promesasWorkers = batch.map((chunk, index) => 
                        this.procesarChunkConWorker(archivoEntrada, chunk, i + index, procesadorChunk)
                    );

                    const resultadosBatch = await Promise.all(promesasWorkers);
                    resultados.push(...resultadosBatch);
                    chunksCompletados += batch.length;

                    this.log('INFO', `Completados ${chunksCompletados}/${chunks.length} chunks`);
                }

                // Combinar resultados
                const archivoSalida = await this.combinarResultados(resultados, opciones.nombreSalida);
                const tiempoTotal = Date.now() - inicioTiempo;

                const estadisticas = {
                    tamañoArchivo,
                    numChunks,
                    numWorkers,
                    tiempoMs: tiempoTotal,
                    velocidadMBs: Math.round((tamañoArchivo / 1024 / 1024) / (tiempoTotal / 1000)),
                    archivoSalida
                };

                this.log('INFO', `Procesamiento con workers completado: ${JSON.stringify(estadisticas)}`);
                resolve({ exito: true, estadisticas });

            } catch (error) {
                this.log('ERROR', `Error en procesamiento con chunks: ${error.message}`);
                reject({ exito: false, error: error.message });
            }
        });
    }

    /**
     * Filtra archivo por condiciones
     * @param {string} archivoEntrada - Archivo a filtrar
     * @param {Function} condicionFiltro - Función de filtro
     * @param {string} archivoSalida - Archivo de salida
     * @returns {Promise<Object>} Resultado del filtrado
     */
    async filtrarArchivo(archivoEntrada, condicionFiltro, archivoSalida = null) {
        const procesador = (linea, numeroLinea) => {
            try {
                if (condicionFiltro(linea, numeroLinea)) {
                    return linea;
                }
                return null;
            } catch (error) {
                this.log('WARN', `Error en filtro línea ${numeroLinea}: ${error.message}`);
                return null;
            }
        };

        return await this.procesarArchivoLineas(archivoEntrada, procesador, archivoSalida);
    }

    /**
     * Transforma archivo aplicando función a cada línea
     * @param {string} archivoEntrada - Archivo a transformar
     * @param {Function} funcionTransformacion - Función de transformación
     * @param {string} archivoSalida - Archivo de salida
     * @returns {Promise<Object>} Resultado de la transformación
     */
    async transformarArchivo(archivoEntrada, funcionTransformacion, archivoSalida = null) {
        const procesador = (linea, numeroLinea) => {
            try {
                return funcionTransformacion(linea, numeroLinea);
            } catch (error) {
                this.log('WARN', `Error en transformación línea ${numeroLinea}: ${error.message}`);
                return linea; // Retornar línea original si hay error
            }
        };

        return await this.procesarArchivoLineas(archivoEntrada, procesador, archivoSalida);
    }

    /**
     * Divide archivo en múltiples archivos más pequeños
     * @param {string} archivoEntrada - Archivo a dividir
     * @param {number} lineasPorArchivo - Líneas por archivo de salida
     * @returns {Promise<Object>} Resultado de la división
     */
    async dividirArchivo(archivoEntrada, lineasPorArchivo = 10000) {
        return new Promise((resolve, reject) => {
            try {
                if (!fs.existsSync(archivoEntrada)) {
                    throw new Error('El archivo de entrada no existe');
                }

                const streamEntrada = fs.createReadStream(archivoEntrada);
                const rl = readline.createInterface({
                    input: streamEntrada,
                    crlfDelay: Infinity
                });

                let archivoActual = 1;
                let lineasEnArchivo = 0;
                let streamSalida = null;
                const archivosCreados = [];
                const inicioTiempo = Date.now();

                const crearNuevoArchivo = () => {
                    if (streamSalida) {
                        streamSalida.end();
                    }
                    const nombreArchivo = `parte_${archivoActual.toString().padStart(3, '0')}.txt`;
                    const rutaArchivo = path.join(this.directorioSalida, nombreArchivo);
                    streamSalida = fs.createWriteStream(rutaArchivo);
                    archivosCreados.push(rutaArchivo);
                    lineasEnArchivo = 0;
                    archivoActual++;
                };

                crearNuevoArchivo();

                rl.on('line', (linea) => {
                    if (lineasEnArchivo >= lineasPorArchivo) {
                        crearNuevoArchivo();
                    }
                    streamSalida.write(linea + '\n');
                    lineasEnArchivo++;
                });

                rl.on('close', () => {
                    if (streamSalida) {
                        streamSalida.end();
                    }

                    const tiempoTotal = Date.now() - inicioTiempo;
                    const estadisticas = {
                        archivosCreados: archivosCreados.length,
                        lineasPorArchivo,
                        tiempoMs: tiempoTotal,
                        archivos: archivosCreados
                    };

                    this.log('INFO', `Archivo dividido: ${JSON.stringify(estadisticas)}`);
                    resolve({ exito: true, estadisticas });
                });

                rl.on('error', (error) => {
                    this.log('ERROR', `Error al dividir archivo: ${error.message}`);
                    reject({ exito: false, error: error.message });
                });

            } catch (error) {
                this.log('ERROR', `Error en división de archivo: ${error.message}`);
                reject({ exito: false, error: error.message });
            }
        });
    }

    /**
     * Combina múltiples archivos en uno solo
     * @param {Array} archivos - Array de rutas de archivos
     * @param {string} archivoSalida - Archivo de salida
     * @returns {Promise<Object>} Resultado de la combinación
     */
    async combinarArchivos(archivos, archivoSalida = null) {
        return new Promise((resolve, reject) => {
            try {
                const nombreSalida = archivoSalida || `combinado_${Date.now()}.txt`;
                const rutaSalida = path.join(this.directorioSalida, nombreSalida);
                const streamSalida = fs.createWriteStream(rutaSalida);
                
                let archivosProcesados = 0;
                let lineasTotales = 0;
                const inicioTiempo = Date.now();

                const procesarSiguienteArchivo = () => {
                    if (archivosProcesados >= archivos.length) {
                        streamSalida.end();
                        const tiempoTotal = Date.now() - inicioTiempo;
                        
                        const estadisticas = {
                            archivosCombinados: archivos.length,
                            lineasTotales,
                            tiempoMs: tiempoTotal,
                            archivoSalida: rutaSalida,
                            tamañoSalida: fs.statSync(rutaSalida).size
                        };

                        this.log('INFO', `Archivos combinados: ${JSON.stringify(estadisticas)}`);
                        resolve({ exito: true, estadisticas });
                        return;
                    }

                    const archivoActual = archivos[archivosProcesados];
                    if (!fs.existsSync(archivoActual)) {
                        this.log('WARN', `Archivo no encontrado: ${archivoActual}`);
                        archivosProcesados++;
                        procesarSiguienteArchivo();
                        return;
                    }

                    const streamEntrada = fs.createReadStream(archivoActual);
                    const rl = readline.createInterface({
                        input: streamEntrada,
                        crlfDelay: Infinity
                    });

                    rl.on('line', (linea) => {
                        streamSalida.write(linea + '\n');
                        lineasTotales++;
                    });

                    rl.on('close', () => {
                        archivosProcesados++;
                        this.log('INFO', `Procesado archivo ${archivosProcesados}/${archivos.length}`);
                        procesarSiguienteArchivo();
                    });

                    rl.on('error', (error) => {
                        this.log('ERROR', `Error procesando ${archivoActual}: ${error.message}`);
                        archivosProcesados++;
                        procesarSiguienteArchivo();
                    });
                };

                procesarSiguienteArchivo();

            } catch (error) {
                this.log('ERROR', `Error al combinar archivos: ${error.message}`);
                reject({ exito: false, error: error.message });
            }
        });
    }

    /**
     * Obtiene estadísticas de un archivo
     * @param {string} archivo - Ruta del archivo
     * @returns {Promise<Object>} Estadísticas del archivo
     */
    async obtenerEstadisticasArchivo(archivo) {
        return new Promise((resolve, reject) => {
            try {
                if (!fs.existsSync(archivo)) {
                    throw new Error('El archivo no existe');
                }

                const stats = fs.statSync(archivo);
                const streamEntrada = fs.createReadStream(archivo);
                const rl = readline.createInterface({
                    input: streamEntrada,
                    crlfDelay: Infinity
                });

                let lineas = 0;
                let caracteres = 0;
                let palabras = 0;
                let lineasVacias = 0;
                const inicioTiempo = Date.now();

                rl.on('line', (linea) => {
                    lineas++;
                    caracteres += linea.length;
                    
                    if (linea.trim() === '') {
                        lineasVacias++;
                    } else {
                        palabras += linea.trim().split(/\s+/).length;
                    }
                });

                rl.on('close', () => {
                    const tiempoTotal = Date.now() - inicioTiempo;
                    
                    const estadisticas = {
                        archivo: path.basename(archivo),
                        tamañoBytes: stats.size,
                        tamañoMB: Math.round(stats.size / 1024 / 1024 * 100) / 100,
                        lineas,
                        lineasVacias,
                        caracteres,
                        palabras,
                        fechaCreacion: stats.birthtime,
                        fechaModificacion: stats.mtime,
                        tiempoAnalisisMs: tiempoTotal
                    };

                    this.log('INFO', `Estadísticas calculadas para ${archivo}`);
                    resolve({ exito: true, estadisticas });
                });

                rl.on('error', (error) => {
                    this.log('ERROR', `Error al analizar archivo: ${error.message}`);
                    reject({ exito: false, error: error.message });
                });

            } catch (error) {
                this.log('ERROR', `Error en estadísticas: ${error.message}`);
                reject({ exito: false, error: error.message });
            }
        });
    }

    /**
     * Divide tamaño en chunks
     */
    dividirEnChunks(tamañoTotal, numChunks) {
        const chunks = [];
        const tamañoChunk = Math.ceil(tamañoTotal / numChunks);
        
        for (let i = 0; i < numChunks; i++) {
            const inicio = i * tamañoChunk;
            const fin = Math.min(inicio + tamañoChunk, tamañoTotal);
            chunks.push({ inicio, fin, tamaño: fin - inicio });
        }
        
        return chunks;
    }

    /**
     * Procesa chunk con worker
     */
    async procesarChunkConWorker(archivo, chunk, indice, procesador) {
        return new Promise((resolve, reject) => {
            const worker = new Worker(__filename, {
                workerData: { archivo, chunk, indice, procesador: procesador.toString() }
            });

            worker.on('message', resolve);
            worker.on('error', reject);
            worker.on('exit', (code) => {
                if (code !== 0) {
                    reject(new Error(`Worker terminó con código ${code}`));
                }
            });
        });
    }

    /**
     * Combina resultados de workers
     */
    async combinarResultados(resultados, nombreSalida = null) {
        const nombreArchivo = nombreSalida || `resultado_${Date.now()}.txt`;
        const rutaSalida = path.join(this.directorioSalida, nombreArchivo);
        const streamSalida = fs.createWriteStream(rutaSalida);

        for (const resultado of resultados.sort((a, b) => a.indice - b.indice)) {
            if (resultado.datos) {
                streamSalida.write(resultado.datos);
            }
        }

        streamSalida.end();
        return rutaSalida;
    }

    /**
     * Sistema de logging
     */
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

    /**
     * Limpia archivos temporales
     */
    limpiarTemporales() {
        try {
            if (fs.existsSync(this.directorioTemporal)) {
                const archivos = fs.readdirSync(this.directorioTemporal);
                archivos.forEach(archivo => {
                    fs.unlinkSync(path.join(this.directorioTemporal, archivo));
                });
            }
            this.log('INFO', 'Archivos temporales limpiados');
        } catch (error) {
            this.log('ERROR', `Error al limpiar temporales: ${error.message}`);
        }
    }
}

// Worker thread code
if (!isMainThread) {
    const { archivo, chunk, indice, procesador } = workerData;
    
    try {
        const buffer = Buffer.alloc(chunk.tamaño);
        const fd = fs.openSync(archivo, 'r');
        fs.readSync(fd, buffer, 0, chunk.tamaño, chunk.inicio);
        fs.closeSync(fd);
        
        const datos = buffer.toString();
        const procesadorFn = eval(`(${procesador})`);
        const resultado = procesadorFn(datos, indice);
        
        parentPort.postMessage({ indice, datos: resultado });
    } catch (error) {
        parentPort.postMessage({ indice, error: error.message });
    }
}

module.exports = ProcesadorArchivos;