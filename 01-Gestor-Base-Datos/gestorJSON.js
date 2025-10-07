const fs = require('fs');
const path = require('path');

/**
 * Clase GestorJSON - Maneja operaciones CRUD en archivos JSON como base de datos
 * Incluye validaciones, manejo de errores y logging completo
 */
class GestorJSON {
    /**
     * Constructor - Inicializa el gestor con el archivo especificado
     * @param {string} archivoBase - Nombre del archivo JSON (por defecto: 'datos.json')
     */
    constructor(archivoBase = 'datos.json') {
        try {
            // Validar nombre de archivo
            if (!archivoBase || typeof archivoBase !== 'string') {
                throw new Error('El nombre del archivo debe ser una cadena válida');
            }

            this.archivo = path.join(__dirname, archivoBase);
            this.backupDir = path.join(__dirname, 'backups');
            this.logFile = path.join(__dirname, 'gestor.log');
            
            this.inicializar();
            this.log('INFO', `GestorJSON inicializado con archivo: ${this.archivo}`);
        } catch (error) {
            this.log('ERROR', `Error en constructor: ${error.message}`);
            throw error;
        }
    }

    /**
     * Inicializa el archivo JSON y directorios necesarios
     * Crea el archivo si no existe y valida su estructura
     */
    inicializar() {
        try {
            // Crear directorio de backups si no existe
            if (!fs.existsSync(this.backupDir)) {
                fs.mkdirSync(this.backupDir, { recursive: true });
            }

            // Crear archivo JSON si no existe
            if (!fs.existsSync(this.archivo)) {
                fs.writeFileSync(this.archivo, JSON.stringify({}, null, 2));
                this.log('INFO', 'Archivo JSON creado exitosamente');
            } else {
                // Validar estructura del archivo existente
                this.validarEstructura();
            }
        } catch (error) {
            this.log('ERROR', `Error en inicialización: ${error.message}`);
            throw new Error(`No se pudo inicializar el gestor: ${error.message}`);
        }
    }

    /**
     * Valida que el archivo JSON tenga una estructura correcta
     */
    validarEstructura() {
        try {
            const contenido = fs.readFileSync(this.archivo, 'utf8');
            JSON.parse(contenido);
        } catch (error) {
            this.log('ERROR', `Archivo JSON corrupto: ${error.message}`);
            // Crear backup del archivo corrupto
            const backupCorrupto = path.join(this.backupDir, `corrupto_${Date.now()}.json`);
            fs.copyFileSync(this.archivo, backupCorrupto);
            // Reinicializar con estructura vacía
            fs.writeFileSync(this.archivo, JSON.stringify({}, null, 2));
            throw new Error('Archivo JSON corrupto. Se creó backup y se reinicializó.');
        }
    }

    /**
     * Lee los datos del archivo JSON con manejo de errores
     * @returns {Object} Datos del archivo JSON
     */
    leer() {
        try {
            if (!fs.existsSync(this.archivo)) {
                throw new Error('El archivo JSON no existe');
            }

            const contenido = fs.readFileSync(this.archivo, 'utf8');
            if (!contenido.trim()) {
                return {};
            }

            return JSON.parse(contenido);
        } catch (error) {
            this.log('ERROR', `Error al leer archivo: ${error.message}`);
            throw new Error(`No se pudo leer el archivo: ${error.message}`);
        }
    }

    /**
     * Escribe datos al archivo JSON con backup automático
     * @param {Object} datos - Datos a escribir
     */
    escribir(datos) {
        try {
            // Validar datos de entrada
            if (typeof datos !== 'object' || datos === null) {
                throw new Error('Los datos deben ser un objeto válido');
            }

            // Crear backup antes de escribir
            this.crearBackup();

            // Escribir datos con formato legible
            fs.writeFileSync(this.archivo, JSON.stringify(datos, null, 2));
            this.log('INFO', 'Datos escritos exitosamente');
        } catch (error) {
            this.log('ERROR', `Error al escribir archivo: ${error.message}`);
            throw new Error(`No se pudo escribir el archivo: ${error.message}`);
        }
    }

    /**
     * Crea un nuevo registro en la tabla especificada
     * @param {string} tabla - Nombre de la tabla
     * @param {Object} registro - Datos del registro
     * @returns {Object} Registro creado con ID asignado
     */
    crear(tabla, registro) {
        try {
            // Validaciones de entrada
            if (!tabla || typeof tabla !== 'string') {
                throw new Error('El nombre de la tabla debe ser una cadena válida');
            }
            if (!registro || typeof registro !== 'object') {
                throw new Error('El registro debe ser un objeto válido');
            }
            if (registro.id) {
                throw new Error('No se puede especificar ID manualmente');
            }

            const datos = this.leer();
            
            // Inicializar tabla si no existe
            if (!datos[tabla]) {
                datos[tabla] = [];
                this.log('INFO', `Tabla '${tabla}' creada`);
            }

            // Generar ID único
            const id = this.generarId();
            const nuevoRegistro = { id, fechaCreacion: new Date().toISOString(), ...registro };
            
            datos[tabla].push(nuevoRegistro);
            this.escribir(datos);
            
            this.log('INFO', `Registro creado en tabla '${tabla}' con ID: ${id}`);
            return nuevoRegistro;
        } catch (error) {
            this.log('ERROR', `Error al crear registro: ${error.message}`);
            throw error;
        }
    }

    /**
     * Obtiene registros de una tabla
     * @param {string} tabla - Nombre de la tabla
     * @param {string} id - ID específico (opcional)
     * @returns {Object|Array|null} Registro específico, todos los registros o null
     */
    obtener(tabla, id = null) {
        try {
            if (!tabla || typeof tabla !== 'string') {
                throw new Error('El nombre de la tabla debe ser una cadena válida');
            }

            const datos = this.leer();
            
            if (!datos[tabla]) {
                this.log('WARN', `Tabla '${tabla}' no existe`);
                return null;
            }

            if (id) {
                const registro = datos[tabla].find(item => item.id === id);
                if (!registro) {
                    this.log('WARN', `Registro con ID '${id}' no encontrado en tabla '${tabla}'`);
                }
                return registro || null;
            }

            this.log('INFO', `Obtenidos ${datos[tabla].length} registros de tabla '${tabla}'`);
            return datos[tabla];
        } catch (error) {
            this.log('ERROR', `Error al obtener registros: ${error.message}`);
            throw error;
        }
    }

    /**
     * Actualiza un registro existente
     * @param {string} tabla - Nombre de la tabla
     * @param {string} id - ID del registro
     * @param {Object} nuevosDatos - Nuevos datos
     * @returns {Object|null} Registro actualizado o null
     */
    actualizar(tabla, id, nuevosDatos) {
        try {
            // Validaciones
            if (!tabla || typeof tabla !== 'string') {
                throw new Error('El nombre de la tabla debe ser una cadena válida');
            }
            if (!id || typeof id !== 'string') {
                throw new Error('El ID debe ser una cadena válida');
            }
            if (!nuevosDatos || typeof nuevosDatos !== 'object') {
                throw new Error('Los nuevos datos deben ser un objeto válido');
            }
            if (nuevosDatos.id) {
                throw new Error('No se puede modificar el ID del registro');
            }

            const datos = this.leer();
            
            if (!datos[tabla]) {
                throw new Error(`La tabla '${tabla}' no existe`);
            }

            const indice = datos[tabla].findIndex(item => item.id === id);
            if (indice === -1) {
                this.log('WARN', `Registro con ID '${id}' no encontrado para actualizar`);
                return null;
            }

            // Preservar datos importantes
            const registroOriginal = datos[tabla][indice];
            datos[tabla][indice] = {
                ...registroOriginal,
                ...nuevosDatos,
                id: registroOriginal.id, // Preservar ID original
                fechaCreacion: registroOriginal.fechaCreacion, // Preservar fecha creación
                fechaActualizacion: new Date().toISOString()
            };

            this.escribir(datos);
            this.log('INFO', `Registro con ID '${id}' actualizado en tabla '${tabla}'`);
            return datos[tabla][indice];
        } catch (error) {
            this.log('ERROR', `Error al actualizar registro: ${error.message}`);
            throw error;
        }
    }

    /**
     * Elimina un registro
     * @param {string} tabla - Nombre de la tabla
     * @param {string} id - ID del registro
     * @returns {boolean} true si se eliminó, false si no se encontró
     */
    eliminar(tabla, id) {
        try {
            if (!tabla || typeof tabla !== 'string') {
                throw new Error('El nombre de la tabla debe ser una cadena válida');
            }
            if (!id || typeof id !== 'string') {
                throw new Error('El ID debe ser una cadena válida');
            }

            const datos = this.leer();
            
            if (!datos[tabla]) {
                throw new Error(`La tabla '${tabla}' no existe`);
            }

            const longitudInicial = datos[tabla].length;
            datos[tabla] = datos[tabla].filter(item => item.id !== id);
            
            const eliminado = datos[tabla].length < longitudInicial;
            
            if (eliminado) {
                this.escribir(datos);
                this.log('INFO', `Registro con ID '${id}' eliminado de tabla '${tabla}'`);
            } else {
                this.log('WARN', `Registro con ID '${id}' no encontrado para eliminar`);
            }

            return eliminado;
        } catch (error) {
            this.log('ERROR', `Error al eliminar registro: ${error.message}`);
            throw error;
        }
    }

    /**
     * Busca registros por campo y valor
     * @param {string} tabla - Nombre de la tabla
     * @param {string} campo - Campo a buscar
     * @param {string} valor - Valor a buscar
     * @returns {Array} Registros encontrados
     */
    buscar(tabla, campo, valor) {
        try {
            if (!tabla || typeof tabla !== 'string') {
                throw new Error('El nombre de la tabla debe ser una cadena válida');
            }
            if (!campo || typeof campo !== 'string') {
                throw new Error('El campo debe ser una cadena válida');
            }
            if (valor === undefined || valor === null) {
                throw new Error('El valor de búsqueda no puede ser nulo');
            }

            const datos = this.leer();
            
            if (!datos[tabla]) {
                this.log('WARN', `Tabla '${tabla}' no existe para búsqueda`);
                return [];
            }

            const resultados = datos[tabla].filter(item => {
                if (!item.hasOwnProperty(campo)) return false;
                
                const valorItem = item[campo];
                const valorBusqueda = valor.toString().toLowerCase();
                
                return valorItem && valorItem.toString().toLowerCase().includes(valorBusqueda);
            });

            this.log('INFO', `Búsqueda en tabla '${tabla}': ${resultados.length} resultados`);
            return resultados;
        } catch (error) {
            this.log('ERROR', `Error en búsqueda: ${error.message}`);
            throw error;
        }
    }

    /**
     * Genera un ID único basado en timestamp y número aleatorio
     * @returns {string} ID único
     */
    generarId() {
        return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Crea un backup del archivo actual
     */
    crearBackup() {
        try {
            if (fs.existsSync(this.archivo)) {
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const backupPath = path.join(this.backupDir, `backup_${timestamp}.json`);
                fs.copyFileSync(this.archivo, backupPath);
                
                // Mantener solo los últimos 10 backups
                this.limpiarBackups();
            }
        } catch (error) {
            this.log('ERROR', `Error al crear backup: ${error.message}`);
        }
    }

    /**
     * Limpia backups antiguos, manteniendo solo los últimos 10
     */
    limpiarBackups() {
        try {
            const archivos = fs.readdirSync(this.backupDir)
                .filter(archivo => archivo.startsWith('backup_'))
                .map(archivo => ({
                    nombre: archivo,
                    ruta: path.join(this.backupDir, archivo),
                    fecha: fs.statSync(path.join(this.backupDir, archivo)).mtime
                }))
                .sort((a, b) => b.fecha - a.fecha);

            // Eliminar backups antiguos (mantener solo 10)
            if (archivos.length > 10) {
                archivos.slice(10).forEach(archivo => {
                    fs.unlinkSync(archivo.ruta);
                });
            }
        } catch (error) {
            this.log('ERROR', `Error al limpiar backups: ${error.message}`);
        }
    }

    /**
     * Sistema de logging para auditoría
     * @param {string} nivel - Nivel del log (INFO, WARN, ERROR)
     * @param {string} mensaje - Mensaje a registrar
     */
    log(nivel, mensaje) {
        try {
            const timestamp = new Date().toISOString();
            const logEntry = `[${timestamp}] ${nivel}: ${mensaje}\n`;
            
            fs.appendFileSync(this.logFile, logEntry);
            
            // También mostrar en consola para desarrollo
            console.log(`${nivel}: ${mensaje}`);
        } catch (error) {
            console.error('Error en sistema de logging:', error.message);
        }
    }

    /**
     * Obtiene estadísticas de la base de datos
     * @returns {Object} Estadísticas completas
     */
    obtenerEstadisticas() {
        try {
            const datos = this.leer();
            const tablas = Object.keys(datos);
            const estadisticas = {
                totalTablas: tablas.length,
                tablas: {},
                totalRegistros: 0,
                tamañoArchivo: fs.statSync(this.archivo).size,
                fechaUltimaModificacion: fs.statSync(this.archivo).mtime
            };

            tablas.forEach(tabla => {
                const registros = datos[tabla].length;
                estadisticas.tablas[tabla] = registros;
                estadisticas.totalRegistros += registros;
            });

            return estadisticas;
        } catch (error) {
            this.log('ERROR', `Error al obtener estadísticas: ${error.message}`);
            throw error;
        }
    }
}

module.exports = GestorJSON;