const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { Parser } = require('json2csv');
const xml2js = require('xml2js');

/**
 * Clase ConversorArchivos - Convierte entre formatos JSON, CSV y XML
 * Incluye validaciones robustas, manejo de errores y logging
 */
class ConversorArchivos {
    /**
     * Constructor - Inicializa el conversor
     */
    constructor() {
        this.formatosValidos = ['json', 'csv', 'xml'];
        this.directorioSalida = path.join(__dirname, 'salidas');
        this.directorioEntrada = path.join(__dirname, 'entradas');
        this.logFile = path.join(__dirname, 'conversor.log');
        
        this.inicializar();
        this.log('INFO', 'ConversorArchivos inicializado');
    }

    /**
     * Inicializa directorios necesarios
     */
    inicializar() {
        try {
            [this.directorioSalida, this.directorioEntrada].forEach(dir => {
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
     * Convierte JSON a CSV
     * @param {Array|Object} datos - Datos JSON a convertir
     * @param {string} nombreArchivo - Nombre del archivo de salida
     * @returns {Object} Resultado de la conversión
     */
    jsonACSV(datos, nombreArchivo = 'salida.csv') {
        try {
            // Validaciones
            if (!datos) {
                throw new Error('Los datos son requeridos');
            }
            if (!nombreArchivo || typeof nombreArchivo !== 'string') {
                throw new Error('El nombre del archivo debe ser válido');
            }

            // Convertir objeto único a array
            const datosArray = Array.isArray(datos) ? datos : [datos];
            
            if (datosArray.length === 0) {
                throw new Error('Los datos no pueden estar vacíos');
            }

            // Configurar parser CSV
            const parser = new Parser({
                delimiter: ',',
                quote: '"',
                escape: '"',
                header: true
            });
            
            const csv = parser.parse(datosArray);
            const rutaCompleta = path.join(this.directorioSalida, nombreArchivo);
            
            fs.writeFileSync(rutaCompleta, csv, 'utf8');
            
            const estadisticas = {
                registros: datosArray.length,
                campos: Object.keys(datosArray[0] || {}).length,
                tamaño: fs.statSync(rutaCompleta).size
            };
            
            this.log('INFO', `JSON convertido a CSV: ${nombreArchivo}`);
            return { 
                exito: true, 
                archivo: rutaCompleta, 
                estadisticas,
                mensaje: `Convertidos ${estadisticas.registros} registros a CSV`
            };
        } catch (error) {
            this.log('ERROR', `Error JSON a CSV: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Convierte CSV a JSON
     * @param {string} archivoCSV - Ruta del archivo CSV
     * @param {string} nombreSalida - Nombre del archivo JSON de salida
     * @returns {Promise<Object>} Resultado de la conversión
     */
    async csvAJSON(archivoCSV, nombreSalida = 'salida.json') {
        return new Promise((resolve) => {
            try {
                // Validaciones
                if (!archivoCSV || !fs.existsSync(archivoCSV)) {
                    throw new Error('El archivo CSV no existe');
                }
                if (!nombreSalida || typeof nombreSalida !== 'string') {
                    throw new Error('El nombre del archivo de salida debe ser válido');
                }

                const resultados = [];
                const rutaCompleta = path.join(this.directorioSalida, nombreSalida);
                
                fs.createReadStream(archivoCSV)
                    .pipe(csv({
                        separator: ',',
                        skipEmptyLines: true,
                        trim: true
                    }))
                    .on('data', (data) => {
                        // Limpiar datos vacíos
                        const datoLimpio = {};
                        Object.keys(data).forEach(key => {
                            if (data[key] && data[key].trim() !== '') {
                                datoLimpio[key.trim()] = data[key].trim();
                            }
                        });
                        if (Object.keys(datoLimpio).length > 0) {
                            resultados.push(datoLimpio);
                        }
                    })
                    .on('end', () => {
                        try {
                            fs.writeFileSync(rutaCompleta, JSON.stringify(resultados, null, 2));
                            
                            const estadisticas = {
                                registros: resultados.length,
                                campos: resultados.length > 0 ? Object.keys(resultados[0]).length : 0,
                                tamaño: fs.statSync(rutaCompleta).size
                            };
                            
                            this.log('INFO', `CSV convertido a JSON: ${nombreSalida}`);
                            resolve({ 
                                exito: true, 
                                archivo: rutaCompleta, 
                                datos: resultados,
                                estadisticas,
                                mensaje: `Convertidos ${estadisticas.registros} registros a JSON`
                            });
                        } catch (error) {
                            this.log('ERROR', `Error al escribir JSON: ${error.message}`);
                            resolve({ exito: false, error: error.message });
                        }
                    })
                    .on('error', (error) => {
                        this.log('ERROR', `Error al leer CSV: ${error.message}`);
                        resolve({ exito: false, error: error.message });
                    });
            } catch (error) {
                this.log('ERROR', `Error CSV a JSON: ${error.message}`);
                resolve({ exito: false, error: error.message });
            }
        });
    }

    /**
     * Convierte JSON a XML
     * @param {Object|Array} datos - Datos JSON a convertir
     * @param {string} nombreArchivo - Nombre del archivo XML de salida
     * @returns {Object} Resultado de la conversión
     */
    jsonAXML(datos, nombreArchivo = 'salida.xml') {
        try {
            // Validaciones
            if (!datos) {
                throw new Error('Los datos son requeridos');
            }
            if (!nombreArchivo || typeof nombreArchivo !== 'string') {
                throw new Error('El nombre del archivo debe ser válido');
            }

            const builder = new xml2js.Builder({
                rootName: 'root',
                xmldec: { version: '1.0', encoding: 'UTF-8' },
                renderOpts: { pretty: true, indent: '  ' }
            });
            
            // Estructurar datos para XML
            const datosEstructurados = Array.isArray(datos) 
                ? { items: { item: datos } }
                : { data: datos };
            
            const xml = builder.buildObject(datosEstructurados);
            const rutaCompleta = path.join(this.directorioSalida, nombreArchivo);
            
            fs.writeFileSync(rutaCompleta, xml, 'utf8');
            
            const estadisticas = {
                elementos: Array.isArray(datos) ? datos.length : 1,
                tamaño: fs.statSync(rutaCompleta).size
            };
            
            this.log('INFO', `JSON convertido a XML: ${nombreArchivo}`);
            return { 
                exito: true, 
                archivo: rutaCompleta,
                estadisticas,
                mensaje: `Convertidos ${estadisticas.elementos} elementos a XML`
            };
        } catch (error) {
            this.log('ERROR', `Error JSON a XML: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Convierte XML a JSON
     * @param {string} archivoXML - Ruta del archivo XML
     * @param {string} nombreSalida - Nombre del archivo JSON de salida
     * @returns {Promise<Object>} Resultado de la conversión
     */
    async xmlAJSON(archivoXML, nombreSalida = 'salida.json') {
        try {
            // Validaciones
            if (!archivoXML || !fs.existsSync(archivoXML)) {
                throw new Error('El archivo XML no existe');
            }
            if (!nombreSalida || typeof nombreSalida !== 'string') {
                throw new Error('El nombre del archivo de salida debe ser válido');
            }

            const xml = fs.readFileSync(archivoXML, 'utf8');
            
            if (!xml.trim()) {
                throw new Error('El archivo XML está vacío');
            }

            const parser = new xml2js.Parser({
                explicitArray: false,
                ignoreAttrs: false,
                trim: true,
                normalize: true
            });
            
            const resultado = await parser.parseStringPromise(xml);
            const rutaCompleta = path.join(this.directorioSalida, nombreSalida);
            
            fs.writeFileSync(rutaCompleta, JSON.stringify(resultado, null, 2));
            
            const estadisticas = {
                elementos: this.contarElementos(resultado),
                tamaño: fs.statSync(rutaCompleta).size
            };
            
            this.log('INFO', `XML convertido a JSON: ${nombreSalida}`);
            return { 
                exito: true, 
                archivo: rutaCompleta, 
                datos: resultado,
                estadisticas,
                mensaje: `Convertidos ${estadisticas.elementos} elementos a JSON`
            };
        } catch (error) {
            this.log('ERROR', `Error XML a JSON: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Lee y valida archivo JSON
     * @param {string} archivo - Ruta del archivo JSON
     * @returns {Object} Resultado de la lectura
     */
    leerJSON(archivo) {
        try {
            if (!archivo || !fs.existsSync(archivo)) {
                throw new Error('El archivo JSON no existe');
            }

            const contenido = fs.readFileSync(archivo, 'utf8');
            
            if (!contenido.trim()) {
                throw new Error('El archivo JSON está vacío');
            }

            const datos = JSON.parse(contenido);
            
            const estadisticas = {
                tipo: Array.isArray(datos) ? 'array' : typeof datos,
                elementos: Array.isArray(datos) ? datos.length : Object.keys(datos).length,
                tamaño: fs.statSync(archivo).size
            };
            
            this.log('INFO', `Archivo JSON leído: ${path.basename(archivo)}`);
            return { 
                exito: true, 
                datos,
                estadisticas,
                mensaje: `Archivo JSON cargado exitosamente`
            };
        } catch (error) {
            this.log('ERROR', `Error al leer JSON: ${error.message}`);
            return { exito: false, error: error.message };
        }
    }

    /**
     * Valida formato de archivo
     * @param {string} archivo - Nombre del archivo
     * @returns {Object} Resultado de la validación
     */
    validarFormato(archivo) {
        try {
            if (!archivo || typeof archivo !== 'string') {
                return { valido: false, error: 'Nombre de archivo inválido' };
            }

            const extension = archivo.split('.').pop().toLowerCase();
            const valido = this.formatosValidos.includes(extension);
            
            return {
                valido,
                extension,
                formatosValidos: this.formatosValidos,
                mensaje: valido ? 'Formato válido' : `Formato no soportado. Use: ${this.formatosValidos.join(', ')}`
            };
        } catch (error) {
            return { valido: false, error: error.message };
        }
    }

    /**
     * Obtiene información de un archivo
     * @param {string} archivo - Ruta del archivo
     * @returns {Object} Información del archivo
     */
    obtenerInfoArchivo(archivo) {
        try {
            if (!fs.existsSync(archivo)) {
                throw new Error('El archivo no existe');
            }

            const stats = fs.statSync(archivo);
            const extension = path.extname(archivo).toLowerCase().substring(1);
            
            return {
                nombre: path.basename(archivo),
                ruta: archivo,
                extension,
                tamaño: stats.size,
                fechaCreacion: stats.birthtime,
                fechaModificacion: stats.mtime,
                esArchivo: stats.isFile(),
                formatoValido: this.formatosValidos.includes(extension)
            };
        } catch (error) {
            return { error: error.message };
        }
    }

    /**
     * Cuenta elementos en un objeto recursivamente
     * @param {Object} obj - Objeto a contar
     * @returns {number} Número de elementos
     */
    contarElementos(obj) {
        if (Array.isArray(obj)) {
            return obj.length;
        }
        if (typeof obj === 'object' && obj !== null) {
            return Object.keys(obj).length;
        }
        return 1;
    }

    /**
     * Sistema de logging
     * @param {string} nivel - Nivel del log
     * @param {string} mensaje - Mensaje a registrar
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
            [this.directorioSalida, this.directorioEntrada].forEach(dir => {
                if (fs.existsSync(dir)) {
                    const archivos = fs.readdirSync(dir);
                    archivos.forEach(archivo => {
                        if (archivo.startsWith('temp_') || archivo.startsWith('tmp_')) {
                            fs.unlinkSync(path.join(dir, archivo));
                        }
                    });
                }
            });
            this.log('INFO', 'Archivos temporales limpiados');
        } catch (error) {
            this.log('ERROR', `Error al limpiar temporales: ${error.message}`);
        }
    }
}

module.exports = ConversorArchivos;