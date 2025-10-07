const mysql = require('mysql2/promise');
const { Client } = require('pg');
const { MongoClient } = require('mongodb');
const sqlite3 = require('sqlite3').verbose();

class GestorBaseDatos {
    constructor() {
        this.conexiones = {};
    }

    // Conectar a MySQL
    async conectarMySQL(config) {
        try {
            this.conexiones.mysql = await mysql.createConnection({
                host: config.host || 'localhost',
                user: config.user || 'root',
                password: config.password || '',
                database: config.database
            });
            console.log('✅ Conectado a MySQL');
            return true;
        } catch (error) {
            console.error('❌ Error conectando a MySQL:', error.message);
            return false;
        }
    }

    // Conectar a PostgreSQL
    async conectarPostgreSQL(config) {
        try {
            this.conexiones.postgresql = new Client({
                host: config.host || 'localhost',
                port: config.port || 5432,
                user: config.user || 'postgres',
                password: config.password || '',
                database: config.database
            });
            await this.conexiones.postgresql.connect();
            console.log('✅ Conectado a PostgreSQL');
            return true;
        } catch (error) {
            console.error('❌ Error conectando a PostgreSQL:', error.message);
            return false;
        }
    }

    // Conectar a MongoDB
    async conectarMongoDB(config) {
        try {
            const uri = config.uri || `mongodb://${config.host || 'localhost'}:${config.port || 27017}`;
            this.conexiones.mongodb = new MongoClient(uri);
            await this.conexiones.mongodb.connect();
            console.log('✅ Conectado a MongoDB');
            return true;
        } catch (error) {
            console.error('❌ Error conectando a MongoDB:', error.message);
            return false;
        }
    }

    // Conectar a SQLite
    async conectarSQLite(rutaArchivo) {
        return new Promise((resolve, reject) => {
            this.conexiones.sqlite = new sqlite3.Database(rutaArchivo, (err) => {
                if (err) {
                    console.error('❌ Error conectando a SQLite:', err.message);
                    reject(false);
                } else {
                    console.log('✅ Conectado a SQLite');
                    resolve(true);
                }
            });
        });
    }

    // Ejecutar consulta SQL (MySQL, PostgreSQL, SQLite)
    async ejecutarSQL(tipoDB, consulta, parametros = []) {
        try {
            let resultado;
            
            switch (tipoDB) {
                case 'mysql':
                    [resultado] = await this.conexiones.mysql.execute(consulta, parametros);
                    break;
                    
                case 'postgresql':
                    resultado = await this.conexiones.postgresql.query(consulta, parametros);
                    resultado = resultado.rows;
                    break;
                    
                case 'sqlite':
                    resultado = await new Promise((resolve, reject) => {
                        if (consulta.toLowerCase().startsWith('select')) {
                            this.conexiones.sqlite.all(consulta, parametros, (err, rows) => {
                                if (err) reject(err);
                                else resolve(rows);
                            });
                        } else {
                            this.conexiones.sqlite.run(consulta, parametros, function(err) {
                                if (err) reject(err);
                                else resolve({ cambios: this.changes, ultimoID: this.lastID });
                            });
                        }
                    });
                    break;
                    
                default:
                    throw new Error('Tipo de base de datos no soportado');
            }
            
            return resultado;
        } catch (error) {
            console.error(`❌ Error ejecutando consulta en ${tipoDB}:`, error.message);
            throw error;
        }
    }

    // Operaciones MongoDB
    async operacionMongoDB(nombreDB, coleccion, operacion, datos = {}) {
        try {
            const db = this.conexiones.mongodb.db(nombreDB);
            const col = db.collection(coleccion);
            let resultado;

            switch (operacion) {
                case 'insertar':
                    resultado = await col.insertOne(datos);
                    break;
                case 'insertarVarios':
                    resultado = await col.insertMany(datos);
                    break;
                case 'buscar':
                    resultado = await col.find(datos).toArray();
                    break;
                case 'buscarUno':
                    resultado = await col.findOne(datos);
                    break;
                case 'actualizar':
                    resultado = await col.updateOne(datos.filtro, { $set: datos.actualizacion });
                    break;
                case 'eliminar':
                    resultado = await col.deleteOne(datos);
                    break;
                default:
                    throw new Error('Operación no soportada');
            }

            return resultado;
        } catch (error) {
            console.error('❌ Error en operación MongoDB:', error.message);
            throw error;
        }
    }

    // Migrar datos entre bases de datos
    async migrarDatos(origen, destino, tabla, mapeoColumnas = {}) {
        try {
            console.log(`🔄 Iniciando migración de ${tabla}...`);
            
            // Obtener datos del origen
            let datosOrigen;
            if (origen.tipo === 'mongodb') {
                datosOrigen = await this.operacionMongoDB(origen.database, tabla, 'buscar', {});
            } else {
                datosOrigen = await this.ejecutarSQL(origen.tipo, `SELECT * FROM ${tabla}`);
            }

            console.log(`📊 Encontrados ${datosOrigen.length} registros`);

            // Insertar en destino
            for (const registro of datosOrigen) {
                let registroMapeado = registro;
                
                // Aplicar mapeo de columnas si existe
                if (Object.keys(mapeoColumnas).length > 0) {
                    registroMapeado = {};
                    for (const [columnaOrigen, columnaDestino] of Object.entries(mapeoColumnas)) {
                        registroMapeado[columnaDestino] = registro[columnaOrigen];
                    }
                }

                if (destino.tipo === 'mongodb') {
                    await this.operacionMongoDB(destino.database, tabla, 'insertar', registroMapeado);
                } else {
                    const columnas = Object.keys(registroMapeado);
                    const valores = Object.values(registroMapeado);
                    const placeholders = columnas.map(() => '?').join(',');
                    
                    await this.ejecutarSQL(
                        destino.tipo,
                        `INSERT INTO ${tabla} (${columnas.join(',')}) VALUES (${placeholders})`,
                        valores
                    );
                }
            }

            console.log('✅ Migración completada exitosamente');
            return { exito: true, registrosMigrados: datosOrigen.length };
        } catch (error) {
            console.error('❌ Error en migración:', error.message);
            return { exito: false, error: error.message };
        }
    }

    // Cerrar todas las conexiones
    async cerrarConexiones() {
        try {
            if (this.conexiones.mysql) {
                await this.conexiones.mysql.end();
                console.log('🔌 Conexión MySQL cerrada');
            }
            
            if (this.conexiones.postgresql) {
                await this.conexiones.postgresql.end();
                console.log('🔌 Conexión PostgreSQL cerrada');
            }
            
            if (this.conexiones.mongodb) {
                await this.conexiones.mongodb.close();
                console.log('🔌 Conexión MongoDB cerrada');
            }
            
            if (this.conexiones.sqlite) {
                this.conexiones.sqlite.close();
                console.log('🔌 Conexión SQLite cerrada');
            }
        } catch (error) {
            console.error('❌ Error cerrando conexiones:', error.message);
        }
    }
}

module.exports = GestorBaseDatos;